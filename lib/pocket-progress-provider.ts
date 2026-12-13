import { progressCopy, type ProgressStage } from "./pocket-progress";
import { progressInstructions, stageDescriptions, type GigaChatResult } from "./gigachat-progress";

export type ProgressExplanation = {
  source: "model" | "fixture" | "calculation";
  text: string;
  reason?: "disabled" | "timeout" | "unavailable" | "mismatch";
};

function usableText(text: string | undefined): text is string {
  return Boolean(text && text.length <= 160 && !/[\d\r\n]/u.test(text));
}

// A conservative language check, never the source of a balance or stage.
function checked(stage: ProgressStage, text: string): ProgressExplanation {
  const has = (pattern: RegExp) => pattern.test(text.toLowerCase());
  const half = has(/половин/);
  const agrees = {
    empty: has(/не (нач|запущ)|пока нет/) && !half,
    started: half && has(/не (пройд|достиг)|меньше половин|до половины/) && !has(/близк/),
    halfway: half && has(/преодолен|пройден|позади|достигнут/) && !has(/не (преодолен|пройден|достигнут)/),
    close: !half && has(/близк|осталось (совсем )?немного/) && !has(/не близк/),
    reached: !half && has(/цель достигнута|ровно столько/) && !has(/не достиг|больше/),
    exceeded: !half && has(/больше|сверх|превыш|перевыполн/) && !has(/не (больше|превыш)/),
  };
  return agrees[stage] ? { source: "model", text }
    : { source: "calculation", reason: "mismatch", text: progressCopy[stage] };
}

export async function explainProgress(
  stage: ProgressStage,
  options: {
    mode?: string;
    key?: string;
    model?: string;
    signal?: AbortSignal;
    gigachat?: (stage: ProgressStage, signal?: AbortSignal) => Promise<GigaChatResult>;
  },
  request: typeof fetch = fetch,
): Promise<ProgressExplanation> {
  const localText = progressCopy[stage];
  if (options.mode === "fixture") return { source: "fixture", text: localText };
  if (options.mode === "gigachat") {
    if (!options.gigachat) return { source: "calculation", reason: "disabled", text: localText };
    const result = await options.gigachat(stage, options.signal);
    if (result.kind === "answer" && result.finished && usableText(result.text)) {
      return checked(stage, result.text);
    }
    return { source: "calculation", reason: result.kind === "timeout" ? "timeout" : "unavailable", text: localText };
  }
  if (options.mode !== "openai" || !options.key || !options.model) {
    return { source: "calculation", reason: "disabled", text: localText };
  }

  const signal = options.signal ?? AbortSignal.timeout(6000);
  try {
    const response = await request("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${options.key}`, "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        model: options.model,
        store: false,
        instructions: progressInstructions,
        input: stageDescriptions[stage],
        max_output_tokens: 300,
      }),
    });
    if (!response.ok) return { source: "calculation", reason: "unavailable", text: localText };

    const payload = await response.json() as {
      status?: string;
      output?: { type: string; content?: { type: string; text?: string }[] }[];
    };
    const text = payload.output?.flatMap((item) => item.type === "message" ? item.content ?? [] : [])
      .filter((part) => part.type === "output_text")
      .map((part) => part.text ?? "").join(" ").trim();
    if (payload.status === "completed" && usableText(text)) {
      return checked(stage, text);
    }
  } catch {
    if (signal.aborted) return { source: "calculation", reason: "timeout", text: localText };
  }
  return { source: "calculation", reason: "unavailable", text: localText };
}
