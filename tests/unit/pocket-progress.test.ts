import { describe, expect, it, vi } from "vitest";
import { isProgressStage, pocketProgress } from "../../lib/pocket-progress";
import { explainProgress } from "../../lib/pocket-progress-provider";

const cases = [
  [0, 1000, "empty", 1000],
  [1, 1000, "started", 999],
  [499, 1000, "started", 501],
  [500, 1000, "halfway", 500],
  [799, 1000, "halfway", 201],
  [800, 1000, "close", 200],
  [999, 1000, "close", 1],
  [1000, 1000, "reached", 0],
  [1200, 1000, "exceeded", 0],
  [999_999_999, 1_000_000_000, "close", 1],
] as const;

describe("explanations for ten synthetic pockets", () => {
  it.each(cases)("%s of %s is %s with %s remaining", async (amount, target, stage, remaining) => {
    expect(pocketProgress(amount, target)).toEqual({ stage, remaining });
    const noExternalCalls = vi.fn<typeof fetch>();
    const explanation = await explainProgress(stage, { mode: "fixture" }, noExternalCalls);
    expect(explanation.source).toBe("fixture");
    expect(explanation.text).toMatch(/^[А-Яа-яЁё ,—-]+[.!]$/u);
    expect(noExternalCalls).not.toHaveBeenCalled();
  });

  it("only accepts named progress stages", () => {
    expect(isProgressStage("close")).toBe(true);
    expect(isProgressStage("a personal note")).toBe(false);
    expect(isProgressStage("__proto__")).toBe(false);
  });
});

describe("model adapter", () => {
  const options = { mode: "openai", key: "test-placeholder", model: "test-model" };

  it("sends a fixed description with no pocket fields and reads an output message", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      status: "completed",
      output: [{ type: "message", content: [{ type: "output_text", text: "До цели осталось немного." }] }],
    }));
    expect(await explainProgress("close", options, request)).toEqual({
      source: "model", text: "До цели осталось немного.",
    });
    const [url, config] = request.mock.calls[0];
    expect(url).toBe("https://api.openai.com/v1/responses");
    expect(JSON.parse(String(config?.body))).toEqual({
      model: "test-model", store: false, instructions: expect.any(String),
      input: "цель близко, но ещё не достигнута", max_output_tokens: 300,
    });
  });

  it("falls back when the provider is not configured", async () => {
    const request = vi.fn<typeof fetch>();
    expect(await explainProgress("empty", { mode: "openai" }, request)).toMatchObject({
      source: "calculation", reason: "disabled",
    });
    expect(request).not.toHaveBeenCalled();
  });

  it("falls back when the provider is unavailable", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));
    expect(await explainProgress("empty", options, request)).toMatchObject({
      source: "calculation", reason: "unavailable",
    });
  });

  it("falls back when the provider misses its deadline", async () => {
    const signal = AbortSignal.abort(new DOMException("Test timeout", "TimeoutError"));
    const request = vi.fn<typeof fetch>().mockRejectedValue(signal.reason);
    expect(await explainProgress("empty", { ...options, signal }, request)).toMatchObject({
      source: "calculation", reason: "timeout",
    });
  });

  it("keeps numbers in the app rather than accepting them from the model", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json({
      status: "completed",
      output: [{ type: "message", content: [{ type: "output_text", text: "Осталось 8000 рублей" }] }],
    }));
    expect(await explainProgress("close", options, request)).toMatchObject({
      source: "calculation", reason: "unavailable",
    });
  });
});
