"use client";

import type { PurchaseOption } from "./types";

export function PurchaseDecisionCard({
  options,
  selectedId,
  onSelect,
  onConfirm,
  onPostpone,
  onDismiss,
}: {
  options: PurchaseOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onConfirm: () => void;
  onPostpone: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="mz-decision-flow" role="radiogroup" aria-label="Откуда списать 5 000 ₽">
      <div className="mz-opt-list">
        {options.map((opt) => {
          const checked = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={checked}
              className="mz-opt"
              onClick={() => onSelect(opt.id)}
            >
              <span className="mz-opt__radio" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2.2 6.2l2.6 2.6 5-5.2"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="mz-opt__body">
                <span className="mz-opt__title">{opt.title}</span>
                <span className={`mz-opt__meta${opt.warn ? " mz-opt__meta--warn" : ""}`}>
                  {opt.meta}
                </span>
              </span>
              <span className={`mz-opt__daily${opt.warn ? " mz-opt__daily--warn" : ""}`}>
                {opt.daily}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mz-decision-actions">
        <button type="button" className="mz-cta-lg" onClick={onConfirm}>
          Беру за 5&nbsp;000&nbsp;₽
        </button>
        <div className="mz-cta-row">
          <button type="button" className="mz-cta-sec" onClick={onPostpone}>
            Отложить
          </button>
          <button type="button" className="mz-cta-ghost" onClick={onDismiss}>
            Не сейчас
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReceiptCard({
  title,
  meta,
  onUndo,
}: {
  title: string;
  meta: string;
  onUndo: () => void;
}) {
  return (
    <div className="mz-receipt-card">
      <div className="mz-event__copy">
        <p className="mz-event__title">{title}</p>
        <p className="mz-event__meta">{meta}</p>
      </div>
      <button type="button" className="mz-event__btn" onClick={onUndo}>
        Отменить
      </button>
    </div>
  );
}
