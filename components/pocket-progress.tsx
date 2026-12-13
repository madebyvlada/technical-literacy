"use client";

import { useState } from "react";
import { MozhnoButton } from "@/components/ui/mozhno-controls";
import { formatRubles } from "@/lib/demo-pockets";
import { pocketProgress, progressCopy } from "@/lib/pocket-progress";
import type { ProgressExplanation } from "@/lib/pocket-progress-provider";

type ExplanationState = ProgressExplanation | "loading" | null;

export function PocketProgress({ amount, target, demo, client }: { amount: number; target: number; client?: import("@/lib/live-pockets").PocketClient; demo?: "loading" | "error" | "timeout" }) {
  const [state, setState] = useState<ExplanationState>(demo === "loading" ? "loading" : demo ? {
    source: "calculation", reason: demo === "error" ? "unavailable" : "timeout",
    text: progressCopy[pocketProgress(amount, target).stage],
  } : null);
  const { stage, remaining } = pocketProgress(amount, target);

  async function explain() {
    setState("loading");
    if (demo) {
      await new Promise(resolve => setTimeout(resolve, 900));
      setState({ source: "fixture", text: progressCopy[stage] });
      return;
    }
    try {
      const session = await client?.auth.getSession();
      const token = session?.data.session?.access_token;
      const response = await fetch(`/api/pocket-progress?stage=${stage}`, {
        method: "POST", redirect: "error",
        headers: token ? { Authorization: "Bearer " + token } : undefined,
        signal: AbortSignal.timeout(9000),
      });
      if (!response.ok) throw new Error("progress unavailable");
      setState(await response.json() as ProgressExplanation);
    } catch (error) {
      setState({
        source: "calculation",
        reason: error instanceof DOMException && error.name === "TimeoutError" ? "timeout" : "unavailable",
        text: progressCopy[stage],
      });
    }
  }

  const retry = state && state !== "loading" && (state.reason === "timeout" || state.reason === "unavailable");
  return <section className="product-panel accounts-page__header" aria-label="Прогресс кармашка">
    <h2 className="type-title-s">Прогресс кармашка</h2>
    <p>{remaining === 0 ? "Цель достигнута" : `До цели ${formatRubles(remaining)}`}</p>
    <MozhnoButton variant="secondary" disabled={state === "loading"} onClick={explain}>
      {retry ? "Повторить объяснение" : "Объяснить прогресс"}
    </MozhnoButton>
    <div role="status">
      {state === "loading" && <p>Готовим объяснение…</p>}
      {state && state !== "loading" && <>
        <p>{state.text}</p>
        <p className="type-caption accounts-page__note">
          {state.source === "model" && "Объяснение ИИ"}
          {state.source === "fixture" && "Учебная заглушка · без вызова ИИ"}
          {state.reason === "mismatch" && "Ответ ИИ не прошёл проверку · показываю расчёт"}
          {state.reason === "disabled" && "Обычный расчёт · ИИ не подключён"}
          {state.reason === "timeout" && "Модель не ответила вовремя · обычный расчёт"}
          {state.reason === "unavailable" && "Объяснение ИИ недоступно · обычный расчёт"}
        </p>
      </>}
    </div>
  </section>;
}
