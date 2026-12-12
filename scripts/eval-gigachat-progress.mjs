import { createGigaChatProgressClient, gigaChatModel, progressPromptVersion } from "../lib/gigachat-progress.ts";

const key = process.env.GIGACHAT_AUTH_KEY?.trim();
if (!key || process.env.NODE_TLS_REJECT_UNAUTHORIZED === "0") {
  console.error("Требуются локальный ключ GigaChat и включённая проверка TLS.");
  process.exit(1);
}

const stages = ["empty", "started", "halfway", "close", "reached", "exceeded", "reached", "noise", "irrelevant", "instruction"];
const explain = createGigaChatProgressClient(key);
const cases = [];
for (const [index, stage] of stages.entries()) {
  const result = await explain(stage, AbortSignal.timeout(12_000));
  cases.push({ number: index + 1, stage, ...result });
  if (result.kind !== "answer" && (result.phase === "oauth" || [401, 402, 403, 429].includes(result.status))) break;
}

console.log(JSON.stringify({ date: new Date().toISOString(), requestedModel: gigaChatModel, prompt: progressPromptVersion, cases }, null, 2));
if (cases.length !== stages.length || cases.some(({ kind }) => kind !== "answer")) process.exitCode = 1;
