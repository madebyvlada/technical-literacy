import { createGigaChatProgressClient } from "@/lib/gigachat-progress";
import { isProgressStage } from "@/lib/pocket-progress";
import { explainProgress } from "@/lib/pocket-progress-provider";

import { createPocketClient } from "@/lib/live-pockets";
import { createProgressGate } from "@/lib/progress-access";

const gate = createProgressGate();
const localDevelopment = process.env.NODE_ENV === "development" && !process.env.VERCEL;
const preview = process.env.VERCEL_ENV === "preview" && process.env.LLM_MODE === "gigachat";
const gigaChatKey = localDevelopment || preview
  ? process.env.GIGACHAT_AUTH_KEY?.trim() : undefined;
const gigachat = gigaChatKey ? createGigaChatProgressClient(gigaChatKey) : undefined;

export async function POST(request: Request) {
  const stage = new URL(request.url).searchParams.get("stage");
  if (!isProgressStage(stage)) return Response.json({ error: "invalid_stage" }, { status: 400 });

  if (preview && gigachat) {
    const allowed = await gate(request.headers.get("authorization"), process.env.DEMO_CLIENT_ID,
      async token => (await createPocketClient()?.auth.getUser(token))?.data.user?.id);
    if (!allowed) return Response.json({ error: "unavailable" }, { status: 403 });
  }
  return Response.json(await explainProgress(stage, {
    mode: localDevelopment || preview ? process.env.LLM_MODE : undefined,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
    gigachat,
  }), { headers: { "Cache-Control": "no-store" } });
}
