"use client";

import { useState } from "react";
import { MozhnoButton } from "@/components/ui/mozhno-controls";
import { formatRubles } from "@/lib/demo-pockets";
import { pocketProgress, progressCopy } from "@/lib/pocket-progress";
import type { ProgressExplanation } from "@/lib/pocket-progress-provider";

type ExplanationState = ProgressExplanation | "loading" | null;

export function PocketProgress({ amount, target }: { amount: number; target: number }) {
  const [state, setState] = useState<ExplanationState>(null);
  const { stage, remaining } = pocketProgress(amount, target);

  async function explain() {
    setState("loading");
    try {
      const response = await fetch(`/api/pocket-progress?stage=${stage}`, {
        method: "POST",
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
          {state.reason === "disabled" && "Обычный расчёт · ИИ не подключён"}
          {state.reason === "timeout" && "Модель не ответила вовремя · обычный расчёт"}
          {state.reason === "unavailable" && "Объяснение ИИ недоступно · обычный расчёт"}
        </p>
      </>}
    </div>
  </section>;
}
