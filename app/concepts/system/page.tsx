"use client";

import { useState, type ReactNode } from "react";
import "./system.css";

type Atmosphere = "warm" | "air";
type BuyState = "ok" | "wait";
type SourceKey = "split" | "free" | "vacation";
type KeiMood = "calm" | "yes" | "wait" | "think";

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

const POCKETS = [
  { name: "Свободно", amount: "18\u00a0000\u00a0₽", tab: "linear-gradient(135deg,#6ee7b7,#a7f3d0)", locked: false },
  { name: "Аренда", amount: "25\u00a0000\u00a0₽", tab: "linear-gradient(135deg,#60a5fa,#93c5fd)", locked: true },
  { name: "Еда", amount: "12\u00a0000\u00a0₽", tab: "linear-gradient(135deg,#fbbf24,#fde68a)", locked: false },
  { name: "Отпуск", amount: "6\u00a0000\u00a0₽", tab: "linear-gradient(135deg,#38bdf8,#7dd3fc)", locked: true },
  { name: "На себя", amount: "2\u00a0000\u00a0₽", tab: "linear-gradient(135deg,#fb923c,#fed7aa)", locked: false },
  { name: "Подписки", amount: "1\u00a0290\u00a0₽", tab: "linear-gradient(135deg,#818cf8,#c7d2fe)", locked: true },
] as const;

/* ---------- Reusable System Components ---------- */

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

function KeiTabIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <rect x="8.6" y="9" width="2.1" height="5" rx="1.05" fill="currentColor" stroke="none" />
      <rect x="13.3" y="9" width="2.1" height="5" rx="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

function KeiFace({
  mood = "calm",
  atmosphere = "warm",
  size = 92,
  tone,
}: {
  mood?: KeiMood;
  atmosphere?: Atmosphere;
  size?: number;
  tone?: "sky";
}) {
  const id = `sys-kei-${mood}-${atmosphere}-${tone ?? "def"}-${size}`;
  const isAir = atmosphere === "air";

  let c1 = isAir ? "#9ad1ff" : "#ffd08c";
  let c2 = isAir ? "#5ea5f5" : "#ff9b6b";
  if (mood === "wait") {
    c1 = isAir ? "#b9c5d8" : "#f5c2ad";
    c2 = isAir ? "#8c9db5" : "#eba8a0";
  } else if (tone === "sky") {
    c1 = "#9bd6ff";
    c2 = "#5fb2f5";
  }

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id={`${id}-g`} cx="35%" cy="28%" r="74%">
          <stop offset="0%" stopColor={isAir || tone === "sky" ? "#f0f7ff" : "#fff5e2"} />
          <stop offset="48%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
        <filter id={`${id}-b`} x="-24%" y="-24%" width="148%" height="148%">
          <feGaussianBlur stdDeviation="4.2" />
        </filter>
      </defs>
      <circle cx="48" cy="49" r="39" fill={`url(#${id}-g)`} filter={`url(#${id}-b)`} opacity="0.96" />
      <circle cx="48" cy="48" r="35" fill={`url(#${id}-g)`} opacity="0.92" />
      {mood === "yes" && (
        <>
          <path d="M32 49c2.5-6.5 9.5-6.5 12 0" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M52 49c2.5-6.5 9.5-6.5 12 0" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" />
        </>
      )}
      {mood === "wait" && (
        <>
          <circle cx="38" cy="49" r="4.6" fill="#ffffff" />
          <circle cx="58" cy="49" r="4.6" fill="#ffffff" />
        </>
      )}
      {mood === "think" && (
        <>
          <ellipse cx="42" cy="41" rx="4.4" ry="7.4" fill="#ffffff" />
          <ellipse cx="60" cy="41" rx="4.4" ry="7.4" fill="#ffffff" />
        </>
      )}
      {mood === "calm" && (
        <>
          <ellipse cx="38" cy="46" rx="4.8" ry="8.8" fill="#ffffff" />
          <ellipse cx="58" cy="46" rx="4.8" ry="8.8" fill="#ffffff" />
        </>
      )}
    </svg>
  );
}

function TabBar({ active }: { active: "kei" | "accounts" }) {
  return (
    <nav className="ui-tabbar" aria-label="Вкладки">
      <div className={`ui-tab ${active === "kei" ? "ui-tab--active" : ""}`}>
        <KeiTabIcon />
        <span>Кэи</span>
      </div>
      <div className={`ui-tab ${active === "accounts" ? "ui-tab--active" : ""}`}>
        <Icon name="wallet" />
        <span>Счета</span>
      </div>
      <div className="ui-tab">
        <Icon name="clock" />
        <span>История</span>
      </div>
      <div className="ui-tab">
        <Icon name="dots" />
        <span>Ещё</span>
      </div>
    </nav>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="sys-phone">
      <div className="sys-status">
        <span>9:41</span>
        <div className="sys-island" aria-hidden="true" />
        <div className="sys-status__icons" aria-hidden="true">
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
      <div className="sys-home-bar" aria-hidden="true"><span /></div>
    </div>
  );
}

/* =====================================================================
 * 4 SYSTEM SCREENS (393x852)
 * ===================================================================== */

function ScreenHome({
  atmosphere,
  undone,
  onUndo,
}: {
  atmosphere: Atmosphere;
  undone: boolean;
  onUndo: () => void;
}) {
  return (
    <>
      <div className="sys-wash sys-wash--home" aria-hidden="true" />
      <div className="sys-body">
        <div className="sc-anchor">
          <div>
            <p className="t-sub">На сегодня</p>
            <p className="t-body-strong sys-num">~1&nbsp;200&nbsp;₽</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text-secondary)" }}>
            <span className="t-sub">15&nbsp;дн. до&nbsp;ЗП</span>
            <Icon name="chevron" size={16} />
          </div>
        </div>

        <div className="sc-chat-stage">
          <div className="sc-kei-center">
            <KeiFace mood="calm" atmosphere={atmosphere} size={104} />
            <div style={{ maxWidth: 280 }}>
              <h3 className="t-title">Доброе утро, Аня</h3>
              <p className="t-body" style={{ color: "var(--text-secondary)" }}>
                Аренда и отпуск на месте. Спроси про любую покупку.
              </p>
            </div>
          </div>

          <div className="ui-list" aria-label="Последнее действие Кэи">
            <div className="ui-row" style={{ alignItems: "flex-start" }}>
              <div className="ui-row__copy">
                <p className="t-body-strong">Аренду перевела под 13%</p>
                <p className="t-sub">
                  {undone ? "Перевод отменён, деньги на счёте" : "Накопительный до 1 ноя, +134\u00a0₽"}
                </p>
              </div>
              <span className="t-body-strong sys-num" style={{ color: "var(--intent-positive)", whiteSpace: "nowrap" }}>
                25&nbsp;000&nbsp;₽
              </span>
            </div>
            <div className="ui-row">
              <span className="t-sub">{undone ? "Можно вернуть обратно" : "1 важное действие"}</span>
              <button type="button" className="ui-btn ui-btn--sm ui-btn--weak" onClick={onUndo}>
                {undone ? "Вернуть" : "Отменить"}
              </button>
            </div>
          </div>
        </div>

        <div className="ui-dock">
          <div className="ui-hints">
            <button type="button" className="ui-hint">Можно купить…?</button>
            <button type="button" className="ui-hint">Хватит до&nbsp;ЗП?</button>
          </div>
          <div className="ui-composer">
            <span>Спроси Кэи…</span>
            <button type="button" className="ui-composer__send" aria-label="Отправить">
              <Icon name="up" size={18} />
            </button>
          </div>
        </div>
        <TabBar active="kei" />
      </div>
    </>
  );
}

function ScreenBuy({
  atmosphere,
  buyState,
  source,
  onSource,
}: {
  atmosphere: Atmosphere;
  buyState: BuyState;
  source: SourceKey;
  onSource: (s: SourceKey) => void;
}) {
  const isWait = buyState === "wait";
  const picked = SOURCES[source];
  return (
    <>
      <div className={`sys-wash ${isWait ? "sys-wash--wait" : "sys-wash--home"}`} aria-hidden="true" />
      <div className="sys-body">
        <div className="ui-nav">
          <span className="ui-glass-ctrl"><Icon name="back" size={18} /> Кэи</span>
          <span className="t-sub sys-num">~1&nbsp;200&nbsp;₽/д</span>
        </div>

        <div className="sc-dialog">
          <div className="sc-user-bubble">
            <p className="t-body">
              {isWait ? "Можно куртку за 14\u00a0000\u00a0₽?" : "Можно кроссовки за 5\u00a0000\u00a0₽?"}
            </p>
          </div>
          <div className="sc-kei-reply">
            <KeiFace mood={isWait ? "wait" : "yes"} atmosphere={atmosphere} size={50} />
            <div className="sc-kei-reply__box">
              <p className="t-title" style={{ color: isWait ? "var(--intent-warning)" : "var(--text-primary)" }}>
                {isWait ? "Пока не стоит" : "Можно"}
              </p>
              <p className="t-body" style={{ color: "var(--text-secondary)" }}>
                {isWait
                  ? "До 1-го останется ~400\u00a0₽ в\u00a0день. Вот спокойные варианты:"
                  : `Аренда и отпуск на месте. Останется ~${picked.daily.replace("/д", "")} в\u00a0день.`}
              </p>
            </div>
          </div>
        </div>

        <div className="ui-sheet-wrap">
          <section className="ui-sheet" aria-label="Выбор решения">
            <div className="ui-grabber" />
            <div className="ui-sheet__head">
              <h4 className="t-title">{isWait ? "Что сделаем?" : "Откуда списать 5\u00a0000\u00a0₽"}</h4>
              <button type="button" className="ui-close" aria-label="Закрыть"><Icon name="close" size={16} /></button>
            </div>

            {isWait ? (
              <div className="ui-list">
                <div className="ui-row" aria-checked="true">
                  <div className="ui-row__left">
                    <span className="ui-radio"><Icon name="check" size={12} /></span>
                    <div className="ui-row__copy">
                      <p className="t-body-strong">Отложить на 2 зарплаты</p>
                      <p className="t-sub">По 7&nbsp;000&nbsp;₽, запас не тронем</p>
                    </div>
                  </div>
                  <span className="t-sub sys-num" style={{ color: "var(--text-primary)", fontWeight: 650, whiteSpace: "nowrap" }}>
                    1&nbsp;200&nbsp;₽/д
                  </span>
                </div>
                <div className="ui-row">
                  <div className="ui-row__left">
                    <span className="ui-radio" />
                    <div className="ui-row__copy">
                      <p className="t-body-strong">Подождать скидку 20%</p>
                      <p className="t-sub">Станет 11&nbsp;200&nbsp;₽</p>
                    </div>
                  </div>
                  <span className="t-sub sys-num" style={{ color: "var(--text-primary)", fontWeight: 650, whiteSpace: "nowrap" }}>
                    −2&nbsp;800&nbsp;₽
                  </span>
                </div>
              </div>
            ) : (
              <div className="ui-list" role="radiogroup" aria-label="Источник оплаты">
                {(["split", "free", "vacation"] as const).map((k) => {
                  const item = SOURCES[k];
                  const active = source === k;
                  return (
                    <button key={k} type="button" role="radio" aria-checked={active} className="ui-row" onClick={() => onSource(k)}>
                      <div className="ui-row__left">
                        <span className="ui-radio">{active && <Icon name="check" size={12} />}</span>
                        <div className="ui-row__copy">
                          <p className="t-body-strong">{item.title}</p>
                          <p className="t-sub">{item.desc}</p>
                        </div>
                      </div>
                      <span
                        className="t-sub sys-num"
                        style={{
                          fontWeight: 650,
                          whiteSpace: "nowrap",
                          color: item.warn ? "var(--intent-warning)" : "var(--text-primary)",
                        }}
                      >
                        {item.daily}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="sc-stack-sm">
              <button type="button" className="ui-btn ui-btn--lg ui-btn--filled">
                {isWait ? "Отложить в хотелки" : "Беру за 5\u00a0000\u00a0₽"}
              </button>
              <div className="sc-pair">
                <button type="button" className="ui-btn ui-btn--md ui-btn--weak">
                  {isWait ? "Всё равно беру" : "Отложить"}
                </button>
                <button type="button" className="ui-btn ui-btn--md ui-btn--link">Не сейчас</button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function ScreenAccounts() {
  return (
    <>
      <div className="sys-wash sys-wash--sky" aria-hidden="true" />
      <div className="sys-body">
        <div className="ui-nav">
          <h3 className="t-title">Счета</h3>
          <span className="t-sub">Карта •• 4417</span>
        </div>

        <div className="sys-scroll" style={{ paddingBottom: 14 }}>
          <section className="sc-pad" style={{ paddingTop: 10, paddingBottom: 16 }}>
            <p className="t-sub">Всего на счетах</p>
            <p className="t-display" style={{ marginTop: 2 }}>75&nbsp;000&nbsp;₽</p>
            <p className="t-sub" style={{ marginTop: 8 }}>
              Свободно <strong style={{ color: "var(--text-primary)" }}>18&nbsp;000&nbsp;₽</strong> · защищено <strong style={{ color: "var(--text-primary)" }}>57&nbsp;000&nbsp;₽</strong>
            </p>
            <div className="sc-tri" style={{ marginTop: 14 }}>
              <button type="button" className="ui-btn ui-btn--md ui-btn--filled" style={{ padding: "0 8px" }}>Пополнить</button>
              <button type="button" className="ui-btn ui-btn--md ui-btn--outline" style={{ padding: "0 8px" }}>Переложить</button>
              <button type="button" className="ui-btn ui-btn--md ui-btn--outline" style={{ padding: "0 8px" }}>Новый</button>
            </div>
          </section>

          <section className="sc-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "0 2px" }}>
              <h4 className="t-body-strong">Кармашки</h4>
              <span className="t-sub">7 шт.</span>
            </div>

            <div className="sc-env-grid">
              {POCKETS.map((p) => (
                <div key={p.name} className="ui-env">
                  <div className="ui-env__tab" style={{ background: p.tab }} aria-hidden="true" />
                  <div className="ui-env__face">
                    <div className="ui-env__name">
                      <span className="t-sub">{p.name}</span>
                      {p.locked && <Icon name="lock" size={13} />}
                    </div>
                    <div className="ui-env__amt">{p.amount}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="ui-list" style={{ marginTop: 2 }}>
              <div className="ui-row" style={{ padding: "12px 16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 99, background: "#e56fa4" }} />
                  <span className="t-body-strong">Подарки</span>
                  <Icon name="lock" size={13} />
                </div>
                <span className="t-body-strong sys-num">4&nbsp;500&nbsp;₽</span>
              </div>
            </div>
          </section>
        </div>
        <TabBar active="accounts" />
      </div>
    </>
  );
}

function ScreenPocket({ atmosphere }: { atmosphere: Atmosphere }) {
  return (
    <>
      <div className="sys-wash sys-wash--sky" aria-hidden="true" />
      <div className="sys-body">
        <div className="ui-nav">
          <span className="ui-glass-ctrl"><Icon name="back" size={18} /> Счета</span>
          <span className="t-body-strong">Отпуск</span>
          <span className="ui-glass-ctrl ui-glass-ctrl--icon" aria-label="Настройки"><Icon name="sliders" size={18} /></span>
        </div>

        <div className="sys-scroll" style={{ paddingBottom: 18 }}>
          <section className="sc-pad" style={{ marginTop: 8 }}>
            <div className="ui-env ui-env--hero">
              <div className="ui-env__tab" style={{ background: "linear-gradient(135deg,#38bdf8,#86cbff)" }} aria-hidden="true" />
              <div className="ui-env__face">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <p className="t-sub">Накоплено</p>
                    <p className="t-display" style={{ marginTop: 2 }}>6&nbsp;000&nbsp;₽</p>
                  </div>
                  <KeiFace mood="calm" atmosphere={atmosphere} tone="sky" size={56} />
                </div>

                <div>
                  <div className="sc-progress"><div className="sc-progress__fill" /></div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                    <span className="t-sub">20% из 30&nbsp;000&nbsp;₽</span>
                    <span className="t-sub">к 1 июня</span>
                  </div>
                </div>

                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--text-secondary)" }}>
                  <Icon name="lock" size={14} />
                  <span className="t-sub">Отпуск не трогаю без твоего согласия</span>
                </div>

                <div className="sc-pair">
                  <button type="button" className="ui-btn ui-btn--md ui-btn--filled">Пополнить</button>
                  <button type="button" className="ui-btn ui-btn--md ui-btn--weak">Переложить</button>
                </div>
              </div>
            </div>
          </section>

          <section className="sc-pad" style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
            <h4 className="t-sub" style={{ paddingLeft: 4 }}>План и история</h4>
            <div className="ui-list">
              <div className="ui-row">
                <div className="ui-row__copy">
                  <p className="t-body-strong">Следующий взнос</p>
                  <p className="t-sub">С зарплаты 1 ноября</p>
                </div>
                <span className="t-body-strong sys-num">+4&nbsp;000&nbsp;₽</span>
              </div>
              <div className="ui-row">
                <div className="ui-row__copy">
                  <p className="t-body-strong">С зарплаты</p>
                  <p className="t-sub">1 октября</p>
                </div>
                <span className="t-body-strong sys-num" style={{ color: "var(--intent-positive)" }}>+4&nbsp;000&nbsp;₽</span>
              </div>
              <div className="ui-row">
                <div className="ui-row__copy">
                  <p className="t-body-strong">Из «Свободно»</p>
                  <p className="t-sub">18 сентября</p>
                </div>
                <span className="t-body-strong sys-num" style={{ color: "var(--intent-positive)" }}>+2&nbsp;000&nbsp;₽</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

/* =====================================================================
 * PAGE
 * ===================================================================== */

export default function SystemConceptPage() {
  const [atmosphere, setAtmosphere] = useState<Atmosphere>("warm");
  const [buyState, setBuyState] = useState<BuyState>("ok");
  const [source, setSource] = useState<SourceKey>("split");
  const [undone, setUndone] = useState(false);

  return (
    <main className="sys-root" data-mood={atmosphere}>
      <header className="sys-header">
        <div>
          <p className="sys-eyebrow">Можно · Система на базе Appetite UI</p>
          <h1 className="sys-title">Строгий iOS-фундамент + лёгкость и лицо Кэи</h1>
          <p className="sys-subtitle">
            По реальным спекам Appetite UI: кнопки-капсулы (<code>radius: full</code>, 56/46/36&nbsp;px, стили Filled/Weak/Outline/Link), капсулы-чипсы и плавающее меню Liquid Glass — плюс наши градиенты, лицо Кэи и матовые конверты.
          </p>
        </div>
        <div className="sys-controls">
          <div className="sys-seg" role="group" aria-label="Атмосфера">
            <button type="button" aria-pressed={atmosphere === "warm"} onClick={() => setAtmosphere("warm")}>
              Тёплое утро
            </button>
            <button type="button" aria-pressed={atmosphere === "air"} onClick={() => setAtmosphere("air")}>
              Чистый воздух
            </button>
          </div>
          <div className="sys-seg" role="group" aria-label="Сценарий покупки">
            <button type="button" aria-pressed={buyState === "ok"} onClick={() => setBuyState("ok")}>
              Можно · 5&nbsp;000&nbsp;₽
            </button>
            <button type="button" aria-pressed={buyState === "wait"} onClick={() => setBuyState("wait")}>
              Пока не стоит · 14&nbsp;000&nbsp;₽
            </button>
          </div>
        </div>
      </header>

      <section className="sys-band" id="screens-top">
        <h2 className="sys-band__title">1. Главный сценарий · чат и решение о покупке</h2>
        <p className="sys-band__desc">
          Главная без бесконечных уведомлений: цифра дня сверху, живая Кэи и максимум одно важное действие. Нажми «Отменить» или выбери другой источник в шторке.
        </p>
        <div className="sys-grid-2">
          <div className="sys-slot">
            <div className="sys-slot__caption">
              <strong>Главная (чат)</strong>
              <span>Кэи · спокойная</span>
            </div>
            <PhoneFrame>
              <ScreenHome atmosphere={atmosphere} undone={undone} onUndo={() => setUndone((v) => !v)} />
            </PhoneFrame>
          </div>
          <div className="sys-slot">
            <div className="sys-slot__caption">
              <strong>Можно купить?</strong>
              <span>{buyState === "ok" ? "Эмоция «Бери» + шторка" : "Эмоция «Пока не стоит»"}</span>
            </div>
            <PhoneFrame>
              <ScreenBuy atmosphere={atmosphere} buyState={buyState} source={source} onSource={setSource} />
            </PhoneFrame>
          </div>
        </div>
      </section>

      <section className="sys-band" id="screens-pockets">
        <h2 className="sys-band__title">2. Счета и кармашек · матовые конверты</h2>
        <p className="sys-band__desc">
          Один спокойный материал на все 7 кармашков: цвет живёт только в верхней вкладке внутри конверта, поэтому нет цветовой каши и сразу видно, что защищено.
        </p>
        <div className="sys-grid-2">
          <div className="sys-slot">
            <div className="sys-slot__caption">
              <strong>Счета и кармашки</strong>
              <span>Сетка 2×3 + баланс дня</span>
            </div>
            <PhoneFrame>
              <ScreenAccounts />
            </PhoneFrame>
          </div>
          <div className="sys-slot">
            <div className="sys-slot__caption">
              <strong>Кармашек · Отпуск</strong>
              <span>Цель, защита и история</span>
            </div>
            <PhoneFrame>
              <ScreenPocket atmosphere={atmosphere} />
            </PhoneFrame>
          </div>
        </div>
      </section>

      <section className="sys-band" id="kit-preview">
        <h2 className="sys-band__title">3. Конструктор системы (одни детали на всё приложение)</h2>
        <p className="sys-band__desc">
          Всё выше собрано из четырёх семейств деталей. Поменяли палитру в одном месте — обновились и экраны, и сам конструктор.
        </p>

        <div className="sys-kit-grid">
          <article className="sys-kit-card">
            <div className="sys-kit-card__head">
              <h3>Лицо Кэи</h3>
              <span>4 базовых состояния</span>
            </div>
            <div className="sys-emotions">
              <div className="sys-emotion-item"><KeiFace mood="calm" atmosphere={atmosphere} size={68} /><span>Спокойная</span></div>
              <div className="sys-emotion-item"><KeiFace mood="yes" atmosphere={atmosphere} size={68} /><span>Бери</span></div>
              <div className="sys-emotion-item"><KeiFace mood="wait" atmosphere={atmosphere} size={68} /><span>Не стоит</span></div>
              <div className="sys-emotion-item"><KeiFace mood="think" atmosphere={atmosphere} size={68} /><span>Думает</span></div>
            </div>
            <div className="sys-token-row">
              <span className="sys-swatch-chip"><i style={{ background: "var(--surface-canvas)" }} />Фон</span>
              <span className="sys-swatch-chip"><i style={{ background: "var(--surface-elevated)" }} />Карточка</span>
              <span className="sys-swatch-chip"><i style={{ background: "var(--intent-positive)" }} />Плюс</span>
              <span className="sys-swatch-chip"><i style={{ background: "var(--intent-warning)" }} />Осторожно</span>
            </div>
          </article>

          <article className="sys-kit-card">
            <div className="sys-kit-card__head">
              <h3>Типографика</h3>
              <span>ровно 5 ступеней</span>
            </div>
            <div className="sys-type-list">
              <div className="sys-type-row"><span className="t-display" style={{ fontSize: 34 }}>1&nbsp;200&nbsp;₽</span><span className="t-sub">Display · 42 px</span></div>
              <div className="sys-type-row"><span className="t-title">Доброе утро</span><span className="t-sub">Title · 22 px</span></div>
              <div className="sys-type-row"><span className="t-body">Основной текст и реплики</span><span className="t-sub">Body · 15,5 px</span></div>
              <div className="sys-type-row"><span className="t-sub">Даты, подписи, пояснения</span><span className="t-sub">Sub · 13,5 px</span></div>
              <div className="sys-type-row"><span style={{ fontSize: 11.5, fontWeight: 500, color: "var(--text-secondary)" }}>Только подписи нижнего меню</span><span className="t-sub">Micro · 11,5 px</span></div>
            </div>
          </article>

          <article className="sys-kit-card">
            <div className="sys-kit-card__head">
              <h3>Button (Appetite UI)</h3>
              <span>radius: full · 56 / 46 / 36 px</span>
            </div>
            <div className="sc-stack-sm">
              <button type="button" className="ui-btn ui-btn--lg ui-btn--filled">Filled · lg (56 px)</button>
              <div className="sc-pair">
                <button type="button" className="ui-btn ui-btn--md ui-btn--weak">Weak · md</button>
                <button type="button" className="ui-btn ui-btn--md ui-btn--outline">Outline · md</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 4 }}>
                <button type="button" className="ui-btn ui-btn--sm ui-btn--weak">Отменить · sm</button>
                <button type="button" className="ui-btn ui-btn--sm ui-btn--outline">Вернуть · sm</button>
                <button type="button" className="ui-btn ui-btn--sm ui-btn--link">Link</button>
              </div>
            </div>
          </article>

          <article className="sys-kit-card">
            <div className="sys-kit-card__head">
              <h3>Матовые конверты</h3>
              <span>единый материал</span>
            </div>
            <div className="sc-env-grid">
              {POCKETS.slice(0, 4).map((p) => (
                <div key={p.name} className="ui-env">
                  <div className="ui-env__tab" style={{ background: p.tab }} aria-hidden="true" />
                  <div className="ui-env__face">
                    <div className="ui-env__name">
                      <span className="t-sub">{p.name}</span>
                      {p.locked && <Icon name="lock" size={13} />}
                    </div>
                    <div className="ui-env__amt">{p.amount}</div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
