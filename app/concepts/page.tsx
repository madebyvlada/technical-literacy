"use client";

import { useState, type ReactNode } from "react";
import "./concepts.css";

type ConceptId = "1" | "2" | "3";
type ScreenId = "home" | "buy" | "pocket";
type BuyState = "ok" | "wait";
type SourceKey = "split" | "free" | "vacation";
type Mood = "calm" | "yes" | "wait";

const SOURCES: Record<
  SourceKey,
  { title: string; desc: string; daily: string; warn?: boolean }
> = {
  split: {
    title: "2\u00a0000 «На себя» и 3\u00a0000 «Свободно»",
    desc: "Цели не сдвинутся",
    daily: "1\u00a0000\u00a0₽/д",
  },
  free: {
    title: "Всё из «Свободно»",
    desc: "В «На себя» останется 2\u00a0000\u00a0₽",
    daily: "870\u00a0₽/д",
  },
  vacation: {
    title: "2\u00a0000 «На себя» и 3\u00a0000 «Отпуск»",
    desc: "Сдвинет отпуск на месяц",
    daily: "1\u00a0200\u00a0₽/д",
    warn: true,
  },
};

const OTHER_POCKETS = [
  { name: "Свободно", amount: "18\u00a0000\u00a0₽", dot: "#2c9e72", tab: "linear-gradient(135deg,#6ee7b7,#a7f3d0)", locked: false },
  { name: "Аренда", amount: "25\u00a0000\u00a0₽", dot: "#3f7ee8", tab: "linear-gradient(135deg,#60a5fa,#93c5fd)", locked: true },
  { name: "Еда", amount: "12\u00a0000\u00a0₽", dot: "#d9921e", tab: "linear-gradient(135deg,#fbbf24,#fde68a)", locked: false },
  { name: "На себя", amount: "2\u00a0000\u00a0₽", dot: "#e0723b", tab: "linear-gradient(135deg,#fb923c,#fed7aa)", locked: false },
  { name: "Подписки", amount: "1\u00a0290\u00a0₽", dot: "#2b94c8", tab: "linear-gradient(135deg,#38bdf8,#bae6fd)", locked: true },
  { name: "Подарки", amount: "4\u00a0500\u00a0₽", dot: "#d4558d", tab: "linear-gradient(135deg,#f472b6,#fbcfe8)", locked: true },
] as const;

const CONCEPTS: Record<
  ConceptId,
  { num: string; name: string; tag: string; desc: string; swatches: string[] }
> = {
  "1": {
    num: "1",
    name: "Солнечный компаньон",
    tag: "Тёплый свет · Figma Кэи",
    desc: "Развитие твоей Кэи из Figma: мягкое тёплое облачко с живыми глазами, которые меняются под ответ. Бумажный фон, одна тихая полоска суммы дня, воздух и ноль лишних рамок.",
    swatches: ["#faf8f5", "#ffbd7c", "#ffffff", "#c9e8ff", "#1e1c1a"],
  },
  "2": {
    num: "2",
    name: "Матовые конверты",
    tag: "Тактильный фарфор · пины №55, №58",
    desc: "Кэи как мягкое фарфоровое существо-капля с живым взглядом. Спокойный алебастр, сгруппированная шторка без коробок и фирменные кармашки в виде матовых конвертов с цветной вкладкой.",
    swatches: ["#f1f3f7", "#ffffff", "#4f94f7", "#171a21"],
  },
  "3": {
    num: "3",
    name: "Кэи-подруга",
    tag: "Графика и антиква · без градиентов",
    desc: "Ноль размытия и свечения: плоский графический персонаж с тёплым румянцем и выразительными глазами. Журнальный контраст антиквы New York и ровных цифр, максимально далеко от ИИ-шаблонов.",
    swatches: ["#fdfcfa", "#e1f28f", "#e6f0f7", "#191a18"],
  },
};

const SCREENS: { id: ScreenId; label: string; sub: string }[] = [
  { id: "home", label: "Главная (чат)", sub: "Цифра дня + 1 карточка" },
  { id: "buy", label: "Можно купить?", sub: "Эмоция Кэи + шторка" },
  { id: "pocket", label: "Кармашек", sub: "«Отпуск» и ещё 6" },
];

/* ---------- 3 Distinct Living Faces of Kei (calm / yes / wait) ---------- */

function KeiFace({
  concept,
  mood = "calm",
  size = 76,
  tone = "warm",
}: {
  concept: ConceptId;
  mood?: Mood;
  size?: number;
  tone?: "warm" | "sky";
}) {
  const id = `kf-${concept}-${mood}-${tone}-${size}`;

  // Concept 1: Soft luminous peach-honey cloud with diffused edge (Figma 213:17 refined)
  if (concept === "1") {
    const c1 = mood === "wait" ? "#f6c1a8" : tone === "sky" ? "#9bd6ff" : "#ffd08a";
    const c2 = mood === "wait" ? "#eca79e" : tone === "sky" ? "#5fb2f5" : "#ff9b6b";
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <defs>
          <radialGradient id={`${id}-bg`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#fff4df" />
            <stop offset="48%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </radialGradient>
          <filter id={`${id}-blur`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>
        </defs>
        <circle cx="48" cy="49" r="39" fill={`url(#${id}-bg)`} filter={`url(#${id}-blur)`} opacity="0.96" />
        <circle cx="48" cy="48" r="35" fill={`url(#${id}-bg)`} opacity="0.92" />
        {mood === "yes" ? (
          <>
            <path d="M32 49c2.5-6.5 9.5-6.5 12 0" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" />
            <path d="M52 49c2.5-6.5 9.5-6.5 12 0" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" />
          </>
        ) : mood === "wait" ? (
          <>
            <circle cx="38" cy="49" r="4.6" fill="#ffffff" />
            <circle cx="58" cy="49" r="4.6" fill="#ffffff" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="46" rx="4.8" ry="8.8" fill="#ffffff" />
            <ellipse cx="58" cy="46" rx="4.8" ry="8.8" fill="#ffffff" />
          </>
        )}
      </svg>
    );
  }

  // Concept 2: Tactile porcelain drop creature with soft specular highlight (pin #58 refined)
  if (concept === "2") {
    const c1 = mood === "wait" ? "#9db2d1" : tone === "sky" ? "#7ac1ff" : "#78b7ff";
    const c2 = mood === "wait" ? "#6e84a3" : "#2f6ee8";
    const blush = mood === "wait" ? "#e8b4be" : "#ffcab0";
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
        <defs>
          <radialGradient id={`${id}-body`} cx="35%" cy="22%" r="78%">
            <stop offset="0%" stopColor="#d8eeff" />
            <stop offset="38%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </radialGradient>
          <radialGradient id={`${id}-blush`} cx="50%" cy="88%" r="52%">
            <stop offset="0%" stopColor={blush} stopOpacity="0.6" />
            <stop offset="100%" stopColor={blush} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M48 10C25 10 12 24.5 12 50C12 73 25.5 86 48 86C70.5 86 84 73 84 50C84 24.5 71 10 48 10Z"
          fill={`url(#${id}-body)`}
        />
        <path
          d="M48 10C25 10 12 24.5 12 50C12 73 25.5 86 48 86C70.5 86 84 73 84 50C84 24.5 71 10 48 10Z"
          fill={`url(#${id}-blush)`}
        />
        <ellipse cx="35" cy="24" rx="13" ry="6" fill="#ffffff" opacity="0.34" transform="rotate(-14 35 24)" />
        {mood === "yes" ? (
          <>
            <path d="M31 50c3-7 10-7 13 0" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
            <path d="M52 50c3-7 10-7 13 0" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : mood === "wait" ? (
          <>
            <circle cx="38" cy="51" r="4.8" fill="#ffffff" />
            <circle cx="58" cy="51" r="4.8" fill="#ffffff" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="48" rx="5.2" ry="9.4" fill="#ffffff" />
            <ellipse cx="58" cy="48" rx="5.2" ry="9.4" fill="#ffffff" />
          </>
        )}
      </svg>
    );
  }

  // Concept 3: Flat organic editorial character, zero gradient/blur (pins #11, #19, #32)
  const fill = mood === "wait" ? "#f1dfa8" : tone === "sky" ? "#cde6f9" : "#e1f28f";
  const cheek = mood === "wait" ? "#eab09c" : "#f5b8a4";
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        d="M17 51C16 26 27 14 48 13C69 12 81 26 80 49C79 72 67 84 47 84C27 84 18 74 17 51Z"
        fill={fill}
        stroke="rgba(25,26,24,0.08)"
        strokeWidth="1.5"
      />
      <ellipse cx="29" cy="59" rx="5.5" ry="3.2" fill={cheek} opacity="0.65" />
      <ellipse cx="67" cy="59" rx="5.5" ry="3.2" fill={cheek} opacity="0.65" />
      {mood === "yes" ? (
        <>
          <path d="M32 47c2.5-6.5 9-6.5 11.5 0" stroke="#191a18" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M52.5 47c2.5-6.5 9-6.5 11.5 0" stroke="#191a18" strokeWidth="4.6" strokeLinecap="round" />
        </>
      ) : mood === "wait" ? (
        <>
          <circle cx="38" cy="48" r="4.5" fill="#191a18" />
          <circle cx="58" cy="48" r="4.5" fill="#191a18" />
        </>
      ) : (
        <>
          <rect x="33.5" y="37" width="8.5" height="17" rx="4.25" fill="#191a18" />
          <rect x="54" y="37" width="8.5" height="17" rx="4.25" fill="#191a18" />
        </>
      )}
    </svg>
  );
}

/* ---------- Clean SF-like Icons (NO spark/star AI clichés, NO emoji) ---------- */

function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const p = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.85,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "back": return <svg {...p}><path d="M15 18l-6-6 6-6" /></svg>;
    case "close": return <svg {...p}><path d="M18 6L6 18M6 6l12 12" /></svg>;
    case "up": return <svg {...p}><path d="M12 19V5M6 11l6-6 6 6" /></svg>;
    case "check": return <svg {...p}><path d="M5 12.5l4.2 4.2L19 7" strokeWidth="2.4" /></svg>;
    case "lock": return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>;
    case "sliders": return <svg {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>;
    case "wallet": return <svg {...p}><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18M16 14.5h2" /></svg>;
    case "clock": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "dots": return <svg {...p}><circle cx="6" cy="12" r="1.4" fill="currentColor" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /><circle cx="18" cy="12" r="1.4" fill="currentColor" /></svg>;
    case "chevron": return <svg {...p}><path d="M9 6l6 6-6 6" /></svg>;
    default: return null;
  }
}

/* Custom tab glyph echoing Kei's face (two eyes in a rounded form — zero AI sparkle!) */
function KeiTabIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <rect x="8.6" y="9" width="2.1" height="5" rx="1.05" fill="currentColor" stroke="none" />
      <rect x="13.3" y="9" width="2.1" height="5" rx="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TabBar() {
  return (
    <nav className="m4-tabbar" aria-label="Вкладки">
      <div className="m4-tab m4-tab--active"><KeiTabIcon /><span>Кэи</span></div>
      <div className="m4-tab"><Icon name="wallet" /><span>Счета</span></div>
      <div className="m4-tab"><Icon name="clock" /><span>История</span></div>
      <div className="m4-tab"><Icon name="dots" /><span>Ещё</span></div>
    </nav>
  );
}

function Phone({ concept, children }: { concept: ConceptId; children: ReactNode }) {
  const cls = concept === "1" ? "c1" : concept === "2" ? "c2" : "c3g";
  return (
    <div className="m4-phone-wrap">
      <div className={`m4-phone ${cls}`}>
        <div className="m4-status">
          <span>9:41</span>
          <div className="m4-island" aria-hidden="true" />
          <div className="m4-status-icons" aria-hidden="true">
            <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
              <rect x="0" y="6.5" width="3" height="4.5" rx="1" />
              <rect x="4.5" y="4.5" width="3" height="6.5" rx="1" />
              <rect x="9" y="2.2" width="3" height="8.8" rx="1" />
              <rect x="13.5" y="0" width="3" height="11" rx="1" />
            </svg>
            <svg width="24" height="12" viewBox="0 0 24 12" fill="none">
              <rect x="0.7" y="1" width="19.6" height="10" rx="2.6" stroke="currentColor" strokeOpacity="0.45" />
              <rect x="2.4" y="2.7" width="15" height="6.6" rx="1.3" fill="currentColor" />
            </svg>
          </div>
        </div>
        {children}
        <div className="m4-home-bar" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}

/* ============================================================
 * CONCEPT 1: «СОЛНЕЧНЫЙ КОМПАНЬОН»
 * ============================================================ */

function C1Home({ undone, onUndo }: { undone: boolean; onUndo: () => void }) {
  return (
    <>
      <div className="c1-wash" aria-hidden="true" />
      <div className="m4-body">
        <div className="c1-anchor">
          <div>
            <p className="tx-sub" style={{ color: "var(--muted)" }}>На сегодня</p>
            <p className="c1-anchor__sum">~1&nbsp;200&nbsp;₽</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)" }}>
            <span className="tx-sub">15&nbsp;дн. до&nbsp;ЗП</span>
            <Icon name="chevron" size={16} />
          </div>
        </div>

        <div className="c1-chat-stage">
          <div className="c1-kei-hero">
            <KeiFace concept="1" mood="calm" size={104} />
            <div className="c1-greeting">
              <h3 className="tx-title">Доброе утро, Аня</h3>
              <p className="tx-body" style={{ color: "var(--muted)" }}>
                Аренда и отпуск на месте. Спроси про любую покупку.
              </p>
            </div>
          </div>

          <article className="c1-action-card" aria-label="Последнее действие Кэи">
            <div className="c1-action-card__row">
              <div className="c1-action-card__copy">
                <p className="tx-body-b">Аренду перевела под 13%</p>
                <p className="tx-sub" style={{ color: "var(--muted)" }}>
                  {undone ? "Перевод отменён, деньги на счёте" : "Накопительный до 1 ноя, +134\u00a0₽"}
                </p>
              </div>
              <span className="tx-body-b m4-num" style={{ color: "var(--accent-pos)", whiteSpace: "nowrap" }}>
                25&nbsp;000&nbsp;₽
              </span>
            </div>
            <div className="c1-action-card__foot">
              <span className="tx-sub" style={{ color: "var(--muted)" }}>
                {undone ? "Можно вернуть обратно" : "1 важное действие"}
              </span>
              <button type="button" className="c1-btn-pill" onClick={onUndo}>
                {undone ? "Вернуть" : "Отменить"}
              </button>
            </div>
          </article>
        </div>

        <div className="c1-dock">
          <div className="c1-hints">
            <button type="button" className="c1-hint">Можно купить…?</button>
            <button type="button" className="c1-hint">Хватит до&nbsp;ЗП?</button>
          </div>
          <div className="c1-composer">
            <span>Спроси Кэи…</span>
            <button type="button" className="c1-send" aria-label="Отправить">
              <Icon name="up" size={18} />
            </button>
          </div>
        </div>
        <TabBar />
      </div>
    </>
  );
}

function C1Buy({ buyState, source, onSource }: { buyState: BuyState; source: SourceKey; onSource: (s: SourceKey) => void }) {
  const isWait = buyState === "wait";
  const picked = SOURCES[source];
  return (
    <>
      <div className={`c1-wash ${isWait ? "c1-wash--wait" : ""}`} aria-hidden="true" />
      <div className="m4-body">
        <div className="m4-nav">
          <span className="m4-nav__back"><Icon name="back" size={20} /> Кэи</span>
          <span className="tx-sub m4-num" style={{ color: "var(--muted)" }}>~1&nbsp;200&nbsp;₽/д</span>
        </div>

        <div className="c1-dialog">
          <div className="c1-user-bubble">
            <p className="tx-body">{isWait ? "Можно куртку за 14\u00a0000\u00a0₽?" : "Можно кроссовки за 5\u00a0000\u00a0₽?"}</p>
          </div>
          <div className="c1-kei-reply">
            <KeiFace concept="1" mood={isWait ? "wait" : "yes"} size={50} />
            <div className="c1-kei-reply__box">
              <p className="tx-title" style={{ color: isWait ? "var(--accent-warn)" : "var(--ink)" }}>
                {isWait ? "Пока не стоит" : "Можно"}
              </p>
              <p className="tx-body" style={{ color: "var(--muted)" }}>
                {isWait
                  ? "До 1-го останется ~400\u00a0₽ в\u00a0день. Вот спокойные варианты:"
                  : `Аренда и отпуск на месте. Останется ~${picked.daily.replace("/д", "")} в\u00a0день.`}
              </p>
            </div>
          </div>
        </div>

        <div className="c1-sheet-wrap">
          <section className="c1-sheet" aria-label="Выбор решения">
            <div className="m4-grabber" />
            <div className="c1-sheet__head">
              <h4 className="tx-title">{isWait ? "Что сделаем?" : "Откуда списать 5\u00a0000\u00a0₽"}</h4>
              <button type="button" className="c1-close" aria-label="Закрыть"><Icon name="close" size={16} /></button>
            </div>

            {isWait ? (
              <div className="c1-inset-group">
                <div className="c1-inset-row" aria-checked="true">
                  <div className="c1-inset-row__left">
                    <span className="c1-radio"><Icon name="check" size={12} /></span>
                    <div className="c1-inset-row__copy">
                      <p className="tx-body-b">Отложить на 2 зарплаты</p>
                      <p className="tx-sub" style={{ color: "var(--muted)" }}>По 7&nbsp;000&nbsp;₽, запас не тронем</p>
                    </div>
                  </div>
                  <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>1&nbsp;200&nbsp;₽/д</span>
                </div>
                <div className="c1-inset-row">
                  <div className="c1-inset-row__left">
                    <span className="c1-radio" />
                    <div className="c1-inset-row__copy">
                      <p className="tx-body-b">Подождать скидку 20%</p>
                      <p className="tx-sub" style={{ color: "var(--muted)" }}>Станет 11&nbsp;200&nbsp;₽</p>
                    </div>
                  </div>
                  <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>−2&nbsp;800&nbsp;₽</span>
                </div>
              </div>
            ) : (
              <div className="c1-inset-group" role="radiogroup" aria-label="Источник оплаты">
                {(["split", "free", "vacation"] as const).map((k) => {
                  const item = SOURCES[k];
                  const active = source === k;
                  return (
                    <button key={k} type="button" role="radio" aria-checked={active} className="c1-inset-row" onClick={() => onSource(k)}>
                      <div className="c1-inset-row__left">
                        <span className="c1-radio">{active && <Icon name="check" size={12} />}</span>
                        <div className="c1-inset-row__copy">
                          <p className="tx-body-b">{item.title}</p>
                          <p className="tx-sub" style={{ color: "var(--muted)" }}>{item.desc}</p>
                        </div>
                      </div>
                      <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap", color: item.warn ? "var(--accent-warn)" : "var(--ink)" }}>
                        {item.daily}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="c1-btn-stack">
              <button type="button" className="c1-btn-primary">
                {isWait ? "Отложить в хотелки" : "Беру за 5\u00a0000\u00a0₽"}
              </button>
              <div className="c1-btn-pair">
                <button type="button" className="c1-btn-secondary">{isWait ? "Всё равно беру" : "Отложить"}</button>
                <button type="button" className="c1-btn-ghost">Не сейчас</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function C1Pocket() {
  return (
    <>
      <div className="c1-wash c1-wash--sky" aria-hidden="true" />
      <div className="m4-body">
        <div className="m4-nav">
          <span className="m4-nav__back"><Icon name="back" size={20} /> Счета</span>
          <span className="tx-body-b">Отпуск</span>
          <Icon name="sliders" size={19} />
        </div>

        <div className="m4-scroll">
          <section className="c1-pocket-hero">
            <div className="c1-pocket-top">
              <div>
                <p className="tx-sub" style={{ color: "var(--muted)" }}>Накоплено</p>
                <p className="tx-display" style={{ marginTop: 2 }}>6&nbsp;000&nbsp;₽</p>
              </div>
              <KeiFace concept="1" mood="calm" tone="sky" size={62} />
            </div>

            <div>
              <div className="c1-progress-track"><div className="c1-progress-fill" /></div>
              <div className="c1-progress-meta tx-sub" style={{ color: "var(--muted)" }}>
                <span>20% из 30&nbsp;000&nbsp;₽</span>
                <span>к 1 июня</span>
              </div>
            </div>

            <div className="c1-protect-tag">
              <Icon name="lock" size={15} />
              <span>Отпуск не трогаю без твоего согласия</span>
            </div>

            <div className="c1-btn-pair">
              <button type="button" className="c1-btn-primary" style={{ height: 48 }}>Пополнить</button>
              <button type="button" className="c1-btn-secondary">Переложить</button>
            </div>
          </section>

          <section className="c1-section-wrap">
            <h3 className="tx-sub" style={{ color: "var(--muted)", paddingLeft: 4 }}>Все кармашки</h3>
            <div className="c1-inset-group">
              {OTHER_POCKETS.map((p) => (
                <div key={p.name} className="c1-inset-row" style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className="c3g-pocket-dot" style={{ background: p.dot }} />
                    <span className="tx-body-b">{p.name}</span>
                    {p.locked && <Icon name="lock" size={14} />}
                  </div>
                  <span className="tx-body-b m4-num">{p.amount}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

/* ============================================================
 * CONCEPT 2: «МАТОВЫЕ КОНВЕРТЫ»
 * ============================================================ */

function C2Home({ undone, onUndo }: { undone: boolean; onUndo: () => void }) {
  return (
    <div className="m4-body">
      <div className="c2-anchor">
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span className="tx-sub" style={{ color: "var(--muted)" }}>На сегодня</span>
          <span className="tx-body-b m4-num">~1&nbsp;200&nbsp;₽</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--muted)" }}>
          <span className="tx-sub">15&nbsp;дн. до&nbsp;ЗП</span>
          <Icon name="chevron" size={15} />
        </div>
      </div>

      <div className="c1-chat-stage">
        <div className="c2-kei-hero-card">
          <KeiFace concept="2" mood="calm" size={96} />
          <div>
            <h3 className="tx-title">Доброе утро, Аня</h3>
            <p className="tx-body" style={{ color: "var(--muted)" }}>
              Аренда и отпуск на месте. Спроси, если хочешь что-то прикинуть.
            </p>
          </div>
        </div>

        <article className="c2-action-card">
          <div className="c1-action-card__row">
            <div className="c1-action-card__copy">
              <p className="tx-body-b">Аренду перевела под 13%</p>
              <p className="tx-sub" style={{ color: "var(--muted)" }}>
                {undone ? "Перевод отменён, деньги на счёте" : "Накопительный до 1 ноя, +134\u00a0₽"}
              </p>
            </div>
            <span className="tx-body-b m4-num" style={{ color: "var(--accent-pos)", whiteSpace: "nowrap" }}>
              25&nbsp;000&nbsp;₽
            </span>
          </div>
          <div className="c1-action-card__foot" style={{ borderTopColor: "var(--line)" }}>
            <span className="tx-sub" style={{ color: "var(--muted)" }}>
              {undone ? "Можно вернуть обратно" : "1 важное действие"}
            </span>
            <button type="button" className="c1-btn-pill" style={{ background: "var(--surface-soft)" }} onClick={onUndo}>
              {undone ? "Вернуть" : "Отменить"}
            </button>
          </div>
        </article>
      </div>

      <div className="c1-dock">
        <div className="c1-hints">
          <button type="button" className="c2-hint">Можно купить…?</button>
          <button type="button" className="c2-hint">Хватит до&nbsp;ЗП?</button>
        </div>
        <div className="c2-composer">
          <span>Спроси Кэи…</span>
          <button type="button" className="c2-send" aria-label="Отправить">
            <Icon name="up" size={18} />
          </button>
        </div>
      </div>
      <TabBar />
    </div>
  );
}

function C2Buy({ buyState, source, onSource }: { buyState: BuyState; source: SourceKey; onSource: (s: SourceKey) => void }) {
  const isWait = buyState === "wait";
  const picked = SOURCES[source];
  return (
    <div className="m4-body">
      <div className="m4-nav">
        <span className="m4-nav__back"><Icon name="back" size={20} /> Кэи</span>
        <span className="tx-sub m4-num" style={{ color: "var(--muted)" }}>~1&nbsp;200&nbsp;₽/д</span>
      </div>

      <div className="c1-dialog">
        <div className="c1-user-bubble" style={{ background: "var(--ink)", color: "#fff" }}>
          <p className="tx-body">{isWait ? "Можно куртку за 14\u00a0000\u00a0₽?" : "Можно кроссовки за 5\u00a0000\u00a0₽?"}</p>
        </div>
        <div className="c1-kei-reply">
          <KeiFace concept="2" mood={isWait ? "wait" : "yes"} size={48} />
          <div className="c2-kei-reply-box">
            <p className="tx-title" style={{ color: isWait ? "var(--accent-warn)" : "var(--ink)" }}>
              {isWait ? "Пока не стоит" : "Можно"}
            </p>
            <p className="tx-body" style={{ color: "var(--muted)" }}>
              {isWait
                ? "До 1-го останется ~400\u00a0₽ в день, обычно тебе нужно больше. Можно так:"
                : `Аренда и отпуск не пострадают. До зарплаты останется ~${picked.daily.replace("/д", "")} в день.`}
            </p>
          </div>
        </div>
      </div>

      <div className="c1-sheet-wrap">
        <section className="c2-sheet" aria-label="Выбор решения">
          <div className="m4-grabber" />
          <div className="c1-sheet__head">
            <h4 className="tx-title">{isWait ? "Что сделаем?" : "Откуда списать 5\u00a0000\u00a0₽"}</h4>
            <button type="button" className="c1-close" aria-label="Закрыть"><Icon name="close" size={16} /></button>
          </div>

          {isWait ? (
            <div className="c2-inset-group">
              <div className="c1-inset-row" aria-checked="true">
                <div className="c1-inset-row__left">
                  <span className="c2-radio"><Icon name="check" size={12} /></span>
                  <div className="c1-inset-row__copy">
                    <p className="tx-body-b">Отложить на 2 зарплаты</p>
                    <p className="tx-sub" style={{ color: "var(--muted)" }}>По 7&nbsp;000&nbsp;₽, запас не тронем</p>
                  </div>
                </div>
                <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>1&nbsp;200&nbsp;₽/д</span>
              </div>
              <div className="c1-inset-row">
                <div className="c1-inset-row__left">
                  <span className="c2-radio" />
                  <div className="c1-inset-row__copy">
                    <p className="tx-body-b">Подождать скидку 20%</p>
                    <p className="tx-sub" style={{ color: "var(--muted)" }}>Станет 11&nbsp;200&nbsp;₽</p>
                  </div>
                </div>
                <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>−2&nbsp;800&nbsp;₽</span>
              </div>
            </div>
          ) : (
            <div className="c2-inset-group" role="radiogroup" aria-label="Источник оплаты">
              {(["split", "free", "vacation"] as const).map((k) => {
                const item = SOURCES[k];
                const active = source === k;
                return (
                  <button key={k} type="button" role="radio" aria-checked={active} className="c1-inset-row" onClick={() => onSource(k)}>
                    <div className="c1-inset-row__left">
                      <span className="c2-radio">{active && <Icon name="check" size={12} />}</span>
                      <div className="c1-inset-row__copy">
                        <p className="tx-body-b">{item.title}</p>
                        <p className="tx-sub" style={{ color: "var(--muted)" }}>{item.desc}</p>
                      </div>
                    </div>
                    <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap", color: item.warn ? "var(--accent-warn)" : "var(--ink)" }}>
                      {item.daily}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="c1-btn-stack">
            <button type="button" className="c2-btn-primary">
              {isWait ? "Отложить в хотелки" : "Беру за 5\u00a0000\u00a0₽"}
            </button>
            <div className="c1-btn-pair">
              <button type="button" className="c2-btn-secondary">{isWait ? "Всё равно беру" : "Отложить"}</button>
              <button type="button" className="c2-btn-ghost">Не сейчас</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function C2Pocket() {
  return (
    <div className="m4-body">
      <div className="m4-nav">
        <span className="m4-nav__back"><Icon name="back" size={20} /> Счета</span>
        <span className="tx-body-b">Отпуск</span>
        <Icon name="sliders" size={19} />
      </div>

      <div className="m4-scroll" style={{ paddingBottom: 16 }}>
        <div className="c2-env-hero">
          <div className="c2-env-tab" aria-hidden="true" />
          <div className="c2-env-face">
            <div className="c1-pocket-top">
              <div>
                <p className="tx-sub" style={{ color: "var(--muted)" }}>Накоплено</p>
                <p className="tx-display" style={{ marginTop: 2 }}>6&nbsp;000&nbsp;₽</p>
              </div>
              <KeiFace concept="2" mood="calm" tone="sky" size={54} />
            </div>

            <div>
              <div className="c1-progress-track" style={{ background: "#e5ebf4" }}>
                <div className="c1-progress-fill" style={{ background: "#2f6ee8" }} />
              </div>
              <div className="c1-progress-meta tx-sub" style={{ color: "var(--muted)" }}>
                <span>20% из 30&nbsp;000&nbsp;₽</span>
                <span>к 1 июня</span>
              </div>
            </div>

            <div className="c1-protect-tag">
              <Icon name="lock" size={15} />
              <span>Отпуск не трогаю</span>
            </div>

            <div className="c1-btn-pair">
              <button type="button" className="c2-btn-primary" style={{ height: 46 }}>Пополнить</button>
              <button type="button" className="c2-btn-secondary" style={{ height: 46 }}>Переложить</button>
            </div>
          </div>
        </div>

        <section className="c1-section-wrap" style={{ marginTop: 22 }}>
          <h3 className="tx-sub" style={{ color: "var(--muted)", paddingLeft: 4 }}>Все кармашки</h3>
          <div className="c2-env-grid">
            {OTHER_POCKETS.map((p) => (
              <div key={p.name} className="c2-mini-env">
                <div className="c2-mini-env__tab" style={{ background: p.tab }} aria-hidden="true" />
                <div className="c2-mini-env__face">
                  <div className="c2-mini-env__name">
                    <span className="tx-sub">{p.name}</span>
                    {p.locked && <Icon name="lock" size={13} />}
                  </div>
                  <div className="c2-mini-env__amt">{p.amount}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ============================================================
 * CONCEPT 3: «КЭИ-ПОДРУГА» (Editorial Graphic — zero blur/glow)
 * ============================================================ */

function C3Home({ undone, onUndo }: { undone: boolean; onUndo: () => void }) {
  return (
    <div className="m4-body">
      <div className="c3g-anchor">
        <div>
          <p className="tx-sub" style={{ color: "var(--muted)" }}>На сегодня</p>
          <p className="c3g-anchor__sum">~1&nbsp;200&nbsp;₽</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--muted)" }}>
          <span className="tx-sub">15&nbsp;дн. до&nbsp;ЗП</span>
          <Icon name="chevron" size={16} />
        </div>
      </div>

      <div className="c1-chat-stage">
        <div className="c3g-kei-hero">
          <div className="c3g-kei-hero__row">
            <KeiFace concept="3" mood="calm" size={82} />
            <div>
              <h3 className="tx-title">Доброе утро, Аня</h3>
              <p className="tx-sub" style={{ color: "var(--muted)", marginTop: 4 }}>Спокойно, всё по плану</p>
            </div>
          </div>
          <p className="tx-body" style={{ color: "var(--muted)", maxWidth: 320 }}>
            Аренда и отпуск на месте. Напиши, если хочешь прикинуть покупку до оплаты.
          </p>
        </div>

        <article className="c3g-action-card">
          <div className="c1-action-card__row">
            <div className="c1-action-card__copy">
              <p className="tx-body-b">Аренду перевела под 13%</p>
              <p className="tx-sub" style={{ color: "var(--muted)" }}>
                {undone ? "Перевод отменён, деньги на счёте" : "Накопительный до 1 ноя, +134\u00a0₽"}
              </p>
            </div>
            <span className="tx-body-b m4-num" style={{ color: "var(--accent-pos)", whiteSpace: "nowrap" }}>
              25&nbsp;000&nbsp;₽
            </span>
          </div>
          <div className="c1-action-card__foot" style={{ borderTopColor: "var(--line)" }}>
            <span className="tx-sub" style={{ color: "var(--muted)" }}>
              {undone ? "Можно вернуть обратно" : "1 важное действие"}
            </span>
            <button type="button" className="c3g-btn-pill" onClick={onUndo}>
              {undone ? "Вернуть" : "Отменить"}
            </button>
          </div>
        </article>
      </div>

      <div className="c1-dock">
        <div className="c1-hints">
          <button type="button" className="c3g-hint">Можно купить…?</button>
          <button type="button" className="c3g-hint">Хватит до&nbsp;ЗП?</button>
        </div>
        <div className="c3g-composer">
          <span>Спроси Кэи…</span>
          <button type="button" className="c3g-send" aria-label="Отправить">
            <Icon name="up" size={18} />
          </button>
        </div>
      </div>
      <TabBar />
    </div>
  );
}

function C3Buy({ buyState, source, onSource }: { buyState: BuyState; source: SourceKey; onSource: (s: SourceKey) => void }) {
  const isWait = buyState === "wait";
  const picked = SOURCES[source];
  return (
    <div className="m4-body">
      <div className="m4-nav">
        <span className="m4-nav__back"><Icon name="back" size={20} /> Кэи</span>
        <span className="tx-sub m4-num" style={{ color: "var(--muted)" }}>~1&nbsp;200&nbsp;₽/д</span>
      </div>

      <div className="c1-dialog">
        <div className="c1-user-bubble" style={{ background: "var(--surface)", color: "var(--ink)", borderRadius: "16px 16px 4px 16px" }}>
          <p className="tx-body">{isWait ? "Можно куртку за 14\u00a0000\u00a0₽?" : "Можно кроссовки за 5\u00a0000\u00a0₽?"}</p>
        </div>
        <div className="c1-kei-reply">
          <KeiFace concept="3" mood={isWait ? "wait" : "yes"} size={50} />
          <div style={{ flex: 1 }}>
            <p className="tx-title" style={{ color: isWait ? "var(--accent-warn)" : "var(--ink)" }}>
              {isWait ? "Пока не стоит" : "Можно"}
            </p>
            <p className="tx-body" style={{ color: "var(--muted)", marginTop: 6 }}>
              {isWait
                ? "До 1-го останется ~400\u00a0₽ в\u00a0день. Вот спокойные варианты:"
                : `Аренда и отпуск на месте. Останется ~${picked.daily.replace("/д", "")} в\u00a0день.`}
            </p>
          </div>
        </div>
      </div>

      <div className="c1-sheet-wrap">
        <section className="c3g-sheet" aria-label="Выбор решения">
          <div className="m4-grabber" />
          <div className="c1-sheet__head">
            <h4 className="tx-title">{isWait ? "Что сделаем?" : "Откуда списать 5\u00a0000\u00a0₽"}</h4>
            <button type="button" className="c1-close" aria-label="Закрыть"><Icon name="close" size={16} /></button>
          </div>

          {isWait ? (
            <div className="c3g-inset-group">
              <div className="c1-inset-row" aria-checked="true">
                <div className="c1-inset-row__left">
                  <span className="c3g-radio"><Icon name="check" size={12} /></span>
                  <div className="c1-inset-row__copy">
                    <p className="tx-body-b">Отложить на 2 зарплаты</p>
                    <p className="tx-sub" style={{ color: "var(--muted)" }}>По 7&nbsp;000&nbsp;₽, запас не тронем</p>
                  </div>
                </div>
                <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>1&nbsp;200&nbsp;₽/д</span>
              </div>
              <div className="c1-inset-row">
                <div className="c1-inset-row__left">
                  <span className="c3g-radio" />
                  <div className="c1-inset-row__copy">
                    <p className="tx-body-b">Подождать скидку 20%</p>
                    <p className="tx-sub" style={{ color: "var(--muted)" }}>Станет 11&nbsp;200&nbsp;₽</p>
                  </div>
                </div>
                <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap" }}>−2&nbsp;800&nbsp;₽</span>
              </div>
            </div>
          ) : (
            <div className="c3g-inset-group" role="radiogroup" aria-label="Источник оплаты">
              {(["split", "free", "vacation"] as const).map((k) => {
                const item = SOURCES[k];
                const active = source === k;
                return (
                  <button key={k} type="button" role="radio" aria-checked={active} className="c1-inset-row" onClick={() => onSource(k)}>
                    <div className="c1-inset-row__left">
                      <span className="c3g-radio">{active && <Icon name="check" size={12} />}</span>
                      <div className="c1-inset-row__copy">
                        <p className="tx-body-b">{item.title}</p>
                        <p className="tx-sub" style={{ color: "var(--muted)" }}>{item.desc}</p>
                      </div>
                    </div>
                    <span className="tx-sub m4-num" style={{ fontWeight: 650, whiteSpace: "nowrap", color: item.warn ? "var(--accent-warn)" : "var(--ink)" }}>
                      {item.daily}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="c1-btn-stack">
            <button type="button" className="c3g-btn-primary">
              {isWait ? "Отложить в хотелки" : "Беру за 5\u00a0000\u00a0₽"}
            </button>
            <div className="c1-btn-pair">
              <button type="button" className="c3g-btn-secondary">{isWait ? "Всё равно беру" : "Отложить"}</button>
              <button type="button" className="c3g-btn-ghost">Не сейчас</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function C3Pocket() {
  return (
    <div className="m4-body">
      <div className="m4-nav">
        <span className="m4-nav__back"><Icon name="back" size={20} /> Счета</span>
        <span className="tx-title" style={{ fontSize: 19 }}>Отпуск</span>
        <Icon name="sliders" size={19} />
      </div>

      <div className="m4-scroll" style={{ paddingBottom: 16 }}>
        <section className="c3g-cover">
          <div className="c1-pocket-top">
            <div>
              <p className="tx-sub" style={{ color: "var(--muted)" }}>Накоплено</p>
              <p className="tx-display" style={{ marginTop: 2 }}>6&nbsp;000&nbsp;₽</p>
            </div>
            <KeiFace concept="3" mood="calm" tone="sky" size={62} />
          </div>

          <div>
            <div className="c1-progress-track" style={{ background: "rgba(25,26,24,0.1)" }}>
              <div className="c1-progress-fill" style={{ background: "#191a18" }} />
            </div>
            <div className="c1-progress-meta tx-sub" style={{ color: "var(--muted)" }}>
              <span>20% из 30&nbsp;000&nbsp;₽</span>
              <span>к 1 июня</span>
            </div>
          </div>

          <div className="c1-protect-tag">
            <Icon name="lock" size={15} />
            <span>Отпуск не трогаю</span>
          </div>

          <div className="c1-btn-pair">
            <button type="button" className="c3g-btn-primary" style={{ height: 46 }}>Пополнить</button>
            <button type="button" className="c3g-btn-secondary" style={{ height: 46, background: "#fdfcfa" }}>Переложить</button>
          </div>
        </section>

        <section className="c1-section-wrap" style={{ marginTop: 24 }}>
          <h3 className="tx-sub" style={{ color: "var(--muted)" }}>Все кармашки</h3>
          <div className="c3g-ledger">
            {OTHER_POCKETS.map((p) => (
              <div key={p.name} className="c3g-ledger-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="c3g-pocket-dot" style={{ background: p.dot }} />
                  <span className="tx-body-b">{p.name}</span>
                  {p.locked && <Icon name="lock" size={14} />}
                </div>
                <span className="tx-body-b m4-num">{p.amount}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------- Router ---------- */

function Render({
  concept,
  screen,
  buyState,
  undone,
  onUndo,
  source,
  onSource,
}: {
  concept: ConceptId;
  screen: ScreenId;
  buyState: BuyState;
  undone: boolean;
  onUndo: () => void;
  source: SourceKey;
  onSource: (s: SourceKey) => void;
}) {
  if (concept === "1") {
    if (screen === "home") return <C1Home undone={undone} onUndo={onUndo} />;
    if (screen === "buy") return <C1Buy buyState={buyState} source={source} onSource={onSource} />;
    return <C1Pocket />;
  }
  if (concept === "2") {
    if (screen === "home") return <C2Home undone={undone} onUndo={onUndo} />;
    if (screen === "buy") return <C2Buy buyState={buyState} source={source} onSource={onSource} />;
    return <C2Pocket />;
  }
  if (screen === "home") return <C3Home undone={undone} onUndo={onUndo} />;
  if (screen === "buy") return <C3Buy buyState={buyState} source={source} onSource={onSource} />;
  return <C3Pocket />;
}

export default function ConceptsPage() {
  const [mode, setMode] = useState<"concept" | "side">("concept");
  const [buyState, setBuyState] = useState<BuyState>("ok");
  const [undone, setUndone] = useState(false);
  const [source, setSource] = useState<SourceKey>("split");

  const toggleUndo = () => setUndone((v) => !v);

  return (
    <main className="m4-root">
      <header className="m4-header">
        <div>
          <p className="m4-eyebrow">Можно · Новая Главная-чат и характер Кэи</p>
          <h1 className="m4-title">Три направления с живым лицом Кэи</h1>
          <p className="m4-subtitle">
            На Главной убрана бесконечная лента уведомлений: только цифра дня, живая Кэи и максимум одно важное действие. Ровно 5 размеров шрифта и строгие отступы во всех трёх вариантах.
          </p>
        </div>

        <div className="m4-controls">
          <div className="m4-seg" role="group" aria-label="Сценарий покупки">
            <button type="button" aria-pressed={buyState === "ok"} onClick={() => setBuyState("ok")}>
              Можно · 5&nbsp;000&nbsp;₽
            </button>
            <button type="button" aria-pressed={buyState === "wait"} onClick={() => setBuyState("wait")}>
              Пока не стоит · 14&nbsp;000&nbsp;₽
            </button>
          </div>
          <div className="m4-seg" role="group" aria-label="Режим просмотра">
            <button type="button" aria-pressed={mode === "concept"} onClick={() => setMode("concept")}>
              По концептам
            </button>
            <button type="button" aria-pressed={mode === "side"} onClick={() => setMode("side")}>
              Бок о бок
            </button>
          </div>
        </div>
      </header>

      <div className="m4-sections">
        {mode === "concept"
          ? (["1", "2", "3"] as const).map((id) => {
              const info = CONCEPTS[id];
              return (
                <section key={id} id={`concept-${id}`}>
                  <div className="m4-group__head">
                    <div>
                      <div className="m4-group__title-line">
                        <span className="m4-group__badge">{info.num}</span>
                        <h2 className="m4-group__title">{info.name}</h2>
                        <span className="m4-group__tag">{info.tag}</span>
                      </div>
                      <p className="m4-group__desc">{info.desc}</p>
                    </div>
                    <div className="m4-swatches" aria-label="Палитра">
                      {info.swatches.map((hex) => (
                        <span key={hex} className="m4-swatch" style={{ background: hex }} title={hex} />
                      ))}
                    </div>
                  </div>
                  <div className="m4-row">
                    {SCREENS.map((sc) => (
                      <div key={sc.id} className="m4-slot">
                        <div className="m4-slot__label">
                          <strong>{sc.label}</strong>
                          <span>{sc.sub}</span>
                        </div>
                        <Phone concept={id}>
                          <Render
                            concept={id}
                            screen={sc.id}
                            buyState={buyState}
                            undone={undone}
                            onUndo={toggleUndo}
                            source={source}
                            onSource={setSource}
                          />
                        </Phone>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })
          : SCREENS.map((sc) => (
              <section key={sc.id} className="m4-screen-group">
                <div className="m4-group__head">
                  <div>
                    <h2 className="m4-group__title">{sc.label}</h2>
                    <p className="m4-group__desc">{sc.sub}</p>
                  </div>
                </div>
                <div className="m4-row">
                  {(["1", "2", "3"] as const).map((id) => (
                    <div key={id} className="m4-slot">
                      <div className="m4-slot__label">
                        <strong>{CONCEPTS[id].num} · {CONCEPTS[id].name}</strong>
                        <span>{id === "1" ? "Тёплый свет" : id === "2" ? "Фарфор и конверты" : "Графика"}</span>
                      </div>
                      <Phone concept={id}>
                        <Render
                          concept={id}
                          screen={sc.id}
                          buyState={buyState}
                          undone={undone}
                          onUndo={toggleUndo}
                          source={source}
                          onSource={setSource}
                        />
                      </Phone>
                    </div>
                  ))}
                </div>
              </section>
            ))}
      </div>
    </main>
  );
}
