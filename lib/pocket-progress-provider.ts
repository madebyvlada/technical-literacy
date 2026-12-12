import { progressCopy, type ProgressStage } from "./pocket-progress";

export type ProgressExplanation = {
  source: "model" | "fixture" | "calculation";
  text: string;
  reason?: "disabled" | "timeout" | "unavailable";
};

const stageDescriptions: Record<ProgressStage, string> = {
  empty: "накопление ещё не началось",
  started: "накопление началось, половина ещё не пройдена",
  halfway: "половина уже пройдена, цель ещё не близка",
  close: "цель близко, но ещё не достигнута",
  reached: "цель достигнута ровно",
  exceeded: "накоплено больше цели",
};

export async function explainProgress(
  stage: ProgressStage,
  options: { mode?: string; key?: string; model?: string; signal?: AbortSignal },
  request: typeof fetch = fetch,
): Promise<ProgressExplanation> {
  const localText = progressCopy[stage];
  if (options.mode === "fixture") return { source: "fixture", text: localText };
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
        instructions: "Объясни этап накопления одной короткой фразой по-русски. Не добавляй цифры, сроки, советы о тратах и вымышленные обстоятельства.",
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
    if (payload.status === "completed" && text && text.length <= 160 && !/[\d\r\n]/u.test(text)) {
      return { source: "model", text };
    }
  } catch {
    if (signal.aborted) return { source: "calculation", reason: "timeout", text: localText };
  }
  return { source: "calculation", reason: "unavailable", text: localText };
}
