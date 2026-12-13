import { describe, expect, it, vi } from "vitest";
import { createGigaChatProgressClient } from "../../lib/gigachat-progress";
import { explainProgress } from "../../lib/pocket-progress-provider";

const token = () => Response.json({
  access_token: "fixture-token",
  expires_at: Math.floor(Date.now() / 1000) + 1800,
});
const answer = (text: string, finish = "stop") => Response.json({
  model: "GigaChat-2",
  choices: [{ message: { content: text }, finish_reason: finish }],
});

describe("GigaChat progress adapter", () => {
  it("uses personal OAuth, reuses the token and sends only predefined stage text", async () => {
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(token())
      .mockResolvedValueOnce(answer("До цели осталось немного."))
      .mockResolvedValueOnce(answer("Теперь цель достигнута."));
    const gigachat = createGigaChatProgressClient("fixture-key", request);
    expect(await explainProgress("close", { mode: "gigachat", gigachat })).toEqual({
      source: "model", text: "До цели осталось немного.",
    });
    expect(await gigachat("reached")).toMatchObject({ kind: "answer", model: "GigaChat-2", finished: true });
    expect(request).toHaveBeenCalledTimes(3);
    const [oauth, options] = request.mock.calls[0];
    expect(oauth).toBe("https://ngw.devices.sberbank.ru:9443/api/v2/oauth");
    expect(options).toMatchObject({
      method: "POST", redirect: "error",
      headers: { Authorization: "Basic fixture-key", RqUID: expect.stringMatching(/^[\da-f-]{36}$/u) },
    });
    expect(String(options?.body)).toBe("scope=GIGACHAT_API_PERS");

    const [api, chat] = request.mock.calls[1];
    expect(api).toBe("https://api.giga.chat/v1/chat/completions");
    expect(chat).toMatchObject({ method: "POST", redirect: "error", headers: { Authorization: "Bearer fixture-token" } });
    expect(JSON.parse(String(chat?.body))).toEqual({
      model: "GigaChat-2", stream: false, temperature: 0.1, max_tokens: 80,
      messages: [
        { role: "system", content: expect.any(String) },
        { role: "user", content: "цель близко, но ещё не достигнута" },
      ],
    });
  });

  it("stops after denied authorization and reports no sensitive response body", async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response("fixture-private-value", { status: 401 }));
    expect(await createGigaChatProgressClient("fixture-key", request)("close")).toEqual({
      kind: "oauth", phase: "oauth", status: 401,
    });
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("uses the same deadline for OAuth and generation and surfaces the timeout", async () => {
    const controller = new AbortController();
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(token()).mockImplementationOnce(async () => {
      controller.abort();
      throw controller.signal.reason;
    });
    const gigachat = createGigaChatProgressClient("fixture-key", request);
    expect(await explainProgress("close", { mode: "gigachat", gigachat, signal: controller.signal }))
      .toMatchObject({ source: "calculation", reason: "timeout" });
    expect(request.mock.calls.map(([, options]) => options?.signal)).toEqual([controller.signal, controller.signal]);
  });

  it.each([
    () => new Response(null, { status: 503 }),
    () => Response.json({ choices: [] }),
    () => answer("Накоплено 42 рубля."),
    () => answer("До цели осталось немного.", "length"),
  ])("falls back on HTTP failure or unusable output", async (response) => {
    const request = vi.fn<typeof fetch>().mockResolvedValueOnce(token()).mockResolvedValueOnce(response());
    const gigachat = createGigaChatProgressClient("fixture-key", request);
    expect(await explainProgress("close", { mode: "gigachat", gigachat }))
      .toMatchObject({ source: "calculation", reason: "unavailable" });
  });

  it("keeps a safe fallback when no credential is configured", async () => {
    expect(await explainProgress("close", { mode: "gigachat" }))
      .toMatchObject({ source: "calculation", reason: "disabled" });
  });
});

it.each([
  ["empty", "Этап накопления пока не запущен.", "model"],
  ["started", "Накоплено лишь половина, до цели ещё близко.", "calculation"],
  ["halfway", "Уже преодолена половина пути, но цель пока далека.", "model"],
  ["close", "Цель близка, но пока не достигнута.", "model"],
  ["reached", "Не удалось определить этап.", "calculation"],
  ["exceeded", "Накоплена уже половина до цели.", "calculation"],
] as const)("checks stage-v2 response for %s", async (stage,text,source)=>{
  const result=await explainProgress(stage,{mode:"gigachat",gigachat:async()=>({kind:"answer",model:"fixture",finished:true,text})});
  expect(result.source).toBe(source);
  if(source==="calculation"){
    expect(result.reason).toBe("mismatch");
    expect(result.text).not.toBe(text);
  }
});

it("does not start a generation if the quota check declines", async()=>{
  const request=vi.fn<typeof fetch>().mockResolvedValueOnce(token()).mockResolvedValueOnce(Response.json({balance:[]}));
  const run=createGigaChatProgressClient("test",request,()=>false);
  expect(await run("halfway")).toMatchObject({status:429});
  expect(request).toHaveBeenCalledTimes(2);
  expect(request.mock.calls[1][0]).toBe("https://api.giga.chat/v1/balance");
});
