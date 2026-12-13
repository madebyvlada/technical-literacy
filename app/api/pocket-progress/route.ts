import {isSituation} from "@/lib/kei-chat";
import { createGigaChatProgressClient } from "@/lib/gigachat-progress";
import { isProgressStage } from "@/lib/pocket-progress";
import { explainProgress } from "@/lib/pocket-progress-provider";

import { createPocketClient } from "@/lib/live-pockets";
import { serverTransport } from "@/lib/gigachat-server";
import { createProgressGate, withinDemoBudget } from "@/lib/progress-access";

const gate = createProgressGate();
const localDevelopment = process.env.NODE_ENV === "development" && !process.env.VERCEL;
const hosted = (process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "production") && process.env.LLM_MODE === "gigachat";
const gigaChatKey = localDevelopment || hosted
  ? process.env.GIGACHAT_AUTH_KEY?.trim() : undefined;
const gigachat = gigaChatKey ? createGigaChatProgressClient(gigaChatKey, hosted ? serverTransport : fetch, hosted ? withinDemoBudget : undefined) : undefined;

export async function POST(request: Request) {
  const stage = new URL(request.url).searchParams.get("stage");
  const prior=new URL(request.url).searchParams.get("prior");
  if(prior!==null&&!isSituation(prior))return Response.json({error:"invalid_context"},{status:400});
  if (stage !== "shoes" && !isSituation(stage) && !isProgressStage(stage)) return Response.json({ error: "invalid_stage" }, { status: 400 });

  if (hosted && gigachat) {
    const allowed = await gate(request.headers.get("authorization"), process.env.DEMO_CLIENT_ID,
      async token => (await createPocketClient()?.auth.getUser(token))?.data.user?.id);
    if (!allowed) return Response.json({ error: "unavailable" }, { status: 403 });
  }
  if (isSituation(stage)) {
    const headers={"Cache-Control":"no-store"};
    if(localDevelopment && process.env.LLM_MODE==="fixture")
      return Response.json({source:"fixture",text:"Учебная заглушка"},{headers});
    const result=process.env.LLM_MODE==="gigachat" && gigachat ? await gigachat(stage,undefined,prior??undefined) : null;
    if(result?.kind==="answer" && result.finished && result.text.length<=200 &&
      !/[0-9₽$@\r\n]|https?:|списала|перевела|оплатила|пароль|код карты/iu.test(result.text))
      return Response.json({source:"model",text:result.text},{headers});
    return Response.json({source:"calculation",reason:result?.kind==="timeout"?"timeout":"unavailable"},{headers});
  }
  if (stage === "shoes") {
    const headers = { "Cache-Control": "no-store" };
    const text = "Аренда и отпуск останутся нетронутыми, а дневной остаток уменьшится.";
    if (localDevelopment && process.env.LLM_MODE === "fixture") {
      return Response.json({ source: "fixture", text }, { headers });
    }
    const result = process.env.LLM_MODE === "gigachat" && gigachat ? await gigachat("shoes") : null;
    if (result?.kind === "answer" && result.finished && result.text.length <= 160 &&
        !/[0-9\r\n]/u.test(result.text) && /аренд/iu.test(result.text) && /отпуск/iu.test(result.text) &&
        /уменьш|сниз|меньше/iu.test(result.text)) {
      return Response.json({ source: "model", text: result.text }, { headers });
    }
    return Response.json({ source: "calculation", text,
      reason: !result ? "disabled" : result.kind === "timeout" ? "timeout" : "unavailable" }, { headers });
  }
  return Response.json(await explainProgress(stage, {
    mode: localDevelopment || hosted ? process.env.LLM_MODE : undefined,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
    gigachat,
  }), { headers: { "Cache-Control": "no-store" } });
}
