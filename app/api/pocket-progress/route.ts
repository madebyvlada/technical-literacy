import { createGigaChatProgressClient } from "@/lib/gigachat-progress";
import { isProgressStage } from "@/lib/pocket-progress";
import { explainProgress } from "@/lib/pocket-progress-provider";

const gigaChatKey = process.env.NODE_ENV === "development" && !process.env.VERCEL
  ? process.env.GIGACHAT_AUTH_KEY?.trim() : undefined;
const gigachat = gigaChatKey ? createGigaChatProgressClient(gigaChatKey) : undefined;

export async function POST(request: Request) {
  const stage = new URL(request.url).searchParams.get("stage");
  if (!isProgressStage(stage)) return Response.json({ error: "invalid_stage" }, { status: 400 });

  const localDevelopment = process.env.NODE_ENV === "development" && !process.env.VERCEL;
  return Response.json(await explainProgress(stage, {
    mode: localDevelopment ? process.env.LLM_MODE : undefined,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
    gigachat,
  }), { headers: { "Cache-Control": "no-store" } });
}
