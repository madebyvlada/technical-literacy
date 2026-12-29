"use client";

import { useEffect, useRef, useState } from "react";
import "./home.css";

type KeiMood = "calm" | "listening" | "thinking" | "happy" | "undone" | "typing";
type SaturationId = "airy" | "calm" | "vivid";
type NavPattern = "ios26" | "split" | "notabs" | "apple";
type ScreenView = "home" | "chat";
type TabId = "kei" | "accounts" | "history" | "more";

const SATURATION_ITEMS: { id: SaturationId; label: string }[] = [
  { id: "airy", label: "Воздушная" },
  { id: "calm", label: "Спокойная" },
  { id: "vivid", label: "Поярче" },
];

type PurchaseOption = {
  id: string;
  title: string;
  meta: string;
  daily: string;
  dailyNum: string;
  warn?: boolean;
  verdictTitle: string;
  verdictBody: string;
};

type ChatMessage = {
  id: number;
  role: "user" | "kei";
  text: string;
};

const ROTATING_PROMPTS = [
  "Можно кроссовки за 5 000 ₽?",
  "Хватит до зарплаты?",
  "Отложим на отпуск?",
  "Спроси Кэи…",
];

const TAB_ITEMS: { id: TabId; label: string }[] = [
  { id: "kei", label: "Кэи" },
  { id: "accounts", label: "Счета" },
  { id: "history", label: "История" },
  { id: "more", label: "Профиль" },
];

const PURCHASE_OPTIONS: PurchaseOption[] = [
  {
    id: "mixed",
    title: "2 000 «На себя» + 3 000 «Свободно»",
    meta: "Цели не сдвинутся",
    daily: "~1 000 ₽/д",
    dailyNum: "~1 000 ₽",
    verdictTitle: "Можно, цели на месте",
    verdictBody: "Выбери, откуда списать 5 000 ₽ — сразу покажу, сколько останется на каждый день до зарплаты.",
  },
  {
    id: "free",
    title: "Всё из «Свободно»",
    meta: "В «На себя» останется 2 000 ₽",
    daily: "~870 ₽/д",
    dailyNum: "~870 ₽",
    verdictTitle: "Можно из «Свободно»",
    verdictBody: "Личные деньги не тронем, но дневной бюджет станет заметно плотнее до конца периода.",
  },
  {
    id: "vacation",
    title: "3 000 «Отпуск» + 2 000 «На себя»",
    meta: "Отпуск сдвинется на месяц",
    daily: "~1 200 ₽/д",
    dailyNum: "~1 200 ₽",
    warn: true,
    verdictTitle: "Можно, но сдвинет отпуск",
    verdictBody: "На день останется привычная сумма, но цель «Отпуск» отложится примерно на один месяц.",
  },
];

const MOOD_COPY: Record<KeiMood, { title: string; subtitle: string }> = {
  calm: {
    title: "Доброе утро, Аня",
    subtitle: "Аренда и отпуск на месте",
  },
  listening: {
    title: "Слушаю тебя",
    subtitle: "Скажи, что хочешь купить или проверить",
  },
  thinking: {
    title: "Сейчас прикину…",
    subtitle: "Смотрю свободные деньги и цели",
  },
  happy: {
    title: "Можно смело",
    subtitle: "Цели не сдвинутся · останется ~1 000 ₽ в день",
  },
  undone: {
    title: "Хорошо, вернула",
    subtitle: "Перевод отменён, деньги снова на счёте",
  },
  typing: {
    title: "Доброе утро, Аня",
    subtitle: "Напиши сумму — всё проверю до оплаты",
  },
};

/* ---------- Fluid ChatGPT-Voice-Dot-Style Kei (condenses straight out of gradient) ---------- */

function KeiFluidDot({
  mood,
  size = 112,
  showEyes = true,
  onTap,
}: {
  mood: KeiMood;
  size?: number;
  showEyes?: boolean;
  onTap?: () => void;
}) {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (!showEyes || mood === "happy" || size < 48) {
      setBlinking(false);
      return;
    }
    let timeoutId: ReturnType<typeof setTimeout>;
    let endId: ReturnType<typeof setTimeout>;
    let secondId: ReturnType<typeof setTimeout>;

    const schedule = () => {
      const delay = 2900 + Math.random() * 2300;
      timeoutId = setTimeout(() => {
        setBlinking(true);
        endId = setTimeout(() => {
          setBlinking(false);
          if (Math.random() < 0.2) {
            secondId = setTimeout(() => {
              setBlinking(true);
              endId = setTimeout(() => {
                setBlinking(false);
                schedule();
              }, 110);
            }, 145);
          } else {
            schedule();
          }
        }, 130);
      }, delay);
    };

    schedule();
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(endId);
      clearTimeout(secondId);
    };
  }, [mood, showEyes, size]);

  const isMini = size < 48;

  const gazeX = mood === "thinking" ? (isMini ? 4.4 : 3.4) : 0;
  const gazeY =
    mood === "typing"
      ? isMini
        ? 6.0
        : 4.8
      : mood === "thinking"
        ? isMini
          ? -3.5
          : -2.8
        : mood === "listening"
          ? isMini
            ? -1.0
            : -0.8
          : 0;

  const baseLeftH = isMini
    ? 25
    : mood === "listening"
      ? 21.5
      : mood === "thinking"
        ? 14
        : mood === "undone"
          ? 13.5
          : mood === "typing"
            ? 15
            : 17.5;

  const baseRightH = isMini
    ? 25
    : mood === "listening"
      ? 21.5
      : mood === "thinking"
        ? 18.5
        : mood === "undone"
          ? 13.5
          : mood === "typing"
            ? 15
            : 17.5;

  const leftH = blinking ? (isMini ? 2.8 : 2.1) : baseLeftH;
  const rightH = blinking ? (isMini ? 2.8 : 2.1) : baseRightH;
  const eyeW = isMini
    ? blinking
      ? 12
      : 10.5
    : blinking
      ? 8.2
      : mood === "listening"
        ? 6.2
        : 6.6;

  const leftCx = (isMini ? 35 : 39) + gazeX;
  const rightCx = (isMini ? 61 : 57) + gazeX;
  const cy = 48 + gazeY;

  const leftRotate = mood === "undone" ? -11 : 0;
  const rightRotate = mood === "undone" ? 11 : 0;
  const eyeTransition = "all 210ms cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <div
      className="hm-dot hm-dot-stage"
      data-mood={mood}
      data-mini={isMini ? "true" : "false"}
      style={{ width: size, height: size, cursor: onTap ? "pointer" : "default" }}
      role={onTap ? "button" : undefined}
      tabIndex={onTap ? 0 : undefined}
      aria-label={onTap ? "Кэи — нажми, чтобы поздороваться" : "Кэи"}
      onClick={onTap}
      onKeyDown={(e) => {
        if (onTap && (e.key === "Enter" || e.key === " ")) onTap();
      }}
    >
      <div className="hm-dot-float">
        {!isMini && mood === "listening" && (
          <>
            <span className="hm-voice-ring" aria-hidden="true" />
            <span className="hm-voice-ring hm-voice-ring--delay" aria-hidden="true" />
          </>
        )}

        {/* Edge-less velvety Blend-Tool cloud: wide aura + pigment body + movable inner hotspot */}
        <span className="hm-dot-shell" aria-hidden="true">
          <span className="hm-blend-spread" />
          <span className="hm-blend-core" />
          <span className="hm-blend-focal" />
        </span>

        {showEyes && (
          <svg
            className="hm-dot-eyes"
            viewBox="0 0 96 96"
            fill="none"
            aria-hidden="true"
          >
            {mood === "happy" ? (
              <g stroke="#ffffff" strokeWidth={isMini ? "7" : "4.2"} strokeLinecap="round" fill="none">
                {isMini ? (
                  <>
                    <path d="M 22 52 Q 31.5 38 41 52" />
                    <path d="M 55 52 Q 64.5 38 74 52" />
                  </>
                ) : (
                  <>
                    <path d="M 27 51 Q 34 41.5 41 51" />
                    <path d="M 55 51 Q 62 41.5 69 51" />
                  </>
                )}
              </g>
            ) : (
              <g>
                <g
                  transform={`rotate(${leftRotate} ${leftCx} ${cy})`}
                  className={mood === "listening" && !blinking ? "hm-eye-listen" : undefined}
                  style={{ transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  <rect
                    x={leftCx - eyeW / 2}
                    y={cy - leftH / 2}
                    width={eyeW}
                    height={leftH}
                    rx={Math.min(eyeW, leftH) / 2}
                    fill="#ffffff"
                    style={{ transition: eyeTransition }}
                  />
                </g>
                <g
                  transform={`rotate(${rightRotate} ${rightCx} ${cy})`}
                  className={mood === "listening" && !blinking ? "hm-eye-listen hm-eye-listen--r" : undefined}
                  style={{ transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  <rect
                    x={rightCx - eyeW / 2}
                    y={cy - rightH / 2}
                    width={eyeW}
                    height={rightH}
                    rx={Math.min(eyeW, rightH) / 2}
                    fill="#ffffff"
                    style={{ transition: eyeTransition }}
                  />
                </g>
              </g>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}

/* ---------- Crisp Apple SF-Symbol-Grade Glyphs ---------- */

function SFIcon({ name, filled }: { name: TabId; filled: boolean }) {
  if (name === "kei") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.6c.4 4.9 3.5 8 8.4 8.4v2c-4.9.4-8 3.5-8.4 8.4h-2c-.4-4.9-3.5-8-8.4-8.4v-2c4.9-.4 8-3.5 8.4-8.4h2z" />
      </svg>
    ) : (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.2c.4 4.6 3.2 7.4 7.8 7.8-4.6.4-7.4 3.2-7.8 7.8-.4-4.6-3.2-7.4-7.8-7.8 4.6-.4 7.4-3.2 7.8-7.8z" />
      </svg>
    );
  }
  if (name === "accounts") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="4" rx="2" />
        <path d="M2.5 11h19v5.2A2.8 2.8 0 0 1 18.7 19H5.3a2.8 2.8 0 0 1-2.8-2.8V11zm12.2 3.5a1 1 0 1 0 0 2h2.2a1 1 0 1 0 0-2h-2.2z" />
      </svg>
    ) : (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5.5" width="18" height="13" rx="3" />
        <path d="M3 9.8h18" />
      </svg>
    );
  }
  if (name === "history") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4zm.8 5v4.3l2.9 1.7a.9.9 0 0 1-.9 1.6l-3.4-2a.9.9 0 0 1-.4-.8V7.8a.9.9 0 0 1 1.8 0z" />
      </svg>
    ) : (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.6" />
        <path d="M12 7.6v4.6l3 1.8" />
      </svg>
    );
  }
  return filled ? (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8.2" r="4" />
      <path d="M4.6 19.6c.4-3.7 3.6-6.2 7.4-6.2s7 2.5 7.4 6.2a1 1 0 0 1-1 1.1H5.6a1 1 0 0 1-1-1.1z" />
    </svg>
  ) : (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M5.2 19.4c.7-3.2 3.4-5.4 6.8-5.4s6.1 2.2 6.8 5.4" />
    </svg>
  );
}

/* ---------- Main Playground Page ---------- */

export default function HomeConceptPage() {
  const [view, setView] = useState<ScreenView>("home");
  const [saturation, setSaturation] = useState<SaturationId>("calm");
  const [navPattern, setNavPattern] = useState<NavPattern>("ios26");
  const [activeTab, setActiveTab] = useState<TabId>("kei");

  // Home state
  const [manualMood, setManualMood] = useState<KeiMood>("calm");
  const [undone, setUndone] = useState(false);
  const [draft, setDraft] = useState("");
  const [promptIndex, setPromptIndex] = useState(0);
  const [promptVisible, setPromptVisible] = useState(true);

  // Chat state
  const [chatQuery, setChatQuery] = useState("Можно кроссовки за 5 000 ₽?");
  const [selectedOptId, setSelectedOptId] = useState<string>("mixed");
  const [confirmed, setConfirmed] = useState(false);
  const [chatPostponed, setChatPostponed] = useState(false);
  const [extraMessages, setExtraMessages] = useState<ChatMessage[]>([]);
  const [chatThinking, setChatThinking] = useState(false);

  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const selectedOpt = PURCHASE_OPTIONS.find((o) => o.id === selectedOptId) ?? PURCHASE_OPTIONS[0];

  const effectiveMood: KeiMood =
    view === "chat"
      ? chatThinking
        ? "thinking"
        : confirmed
          ? "happy"
          : manualMood === "undone"
            ? "undone"
            : manualMood === "listening"
              ? "listening"
              : draft.trim().length > 0
                ? "typing"
                : "calm"
      : draft.trim().length > 0 && manualMood === "calm"
        ? "typing"
        : manualMood;

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (draft.length > 0 || effectiveMood === "listening") return;
    const timer = setInterval(() => {
      setPromptVisible(false);
      setTimeout(() => {
        setPromptIndex((prev) => (prev + 1) % ROTATING_PROMPTS.length);
        setPromptVisible(true);
      }, 260);
    }, 3400);
    return () => clearInterval(timer);
  }, [draft, effectiveMood]);

  useEffect(() => {
    if (view === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [extraMessages, chatThinking, confirmed, view]);

  function selectMood(next: KeiMood) {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setView("home");
    setManualMood(next);
    setUndone(next === "undone");
  }

  function toggleMic() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setManualMood((m) => (m === "listening" ? "calm" : "listening"));
  }

  function toggleUndoHome() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    const nextUndone = !undone;
    setUndone(nextUndone);
    setManualMood(nextUndone ? "undone" : "calm");
  }

  function handleSendHome() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    const clean = draft.trim() || ROTATING_PROMPTS[promptIndex];
    const query = clean === "Спроси Кэи…" ? "Можно кроссовки за 5 000 ₽?" : clean;
    setDraft("");
    setChatQuery(query);
    setConfirmed(false);
    setChatPostponed(false);
    setExtraMessages([]);
    setManualMood("calm");
    setView("chat");
    setChatThinking(true);
    replyTimerRef.current = setTimeout(() => {
      setChatThinking(false);
    }, 780);
  }

  function handleSendChat() {
    const clean = draft.trim();
    if (!clean) return;
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setDraft("");
    setManualMood("calm");
    const uid = Date.now();
    setExtraMessages((prev) => [...prev, { id: uid, role: "user", text: clean }]);
    setChatThinking(true);
    replyTimerRef.current = setTimeout(() => {
      setChatThinking(false);
      setExtraMessages((prev) => [
        ...prev,
        {
          id: uid + 1,
          role: "kei",
          text: `Учла «${clean}». Аренда и отпуск по-прежнему защищены — свободно останется ${selectedOpt.dailyNum} в день.`,
        },
      ]);
    }, 800);
  }

  function handleConfirmPurchase() {
    setConfirmed(true);
    setChatPostponed(false);
    setManualMood("happy");
  }

  function handleUndoPurchase() {
    setConfirmed(false);
    setManualMood("undone");
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      setManualMood("calm");
    }, 2200);
  }

  function handleKeiTap() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setManualMood("happy");
    replyTimerRef.current = setTimeout(() => {
      setManualMood(undone ? "undone" : "calm");
    }, 1500);
  }

  const copy = MOOD_COPY[effectiveMood];
  const activeTabIndex4 = Math.max(0, TAB_ITEMS.findIndex((t) => t.id === activeTab));
  const activeTabIndex3 = Math.max(0, TAB_ITEMS.slice(0, 3).findIndex((t) => t.id === activeTab));

  return (
    <main className="hm-root">
      <header className="hm-bar">
        <div>
          <p className="hm-eyebrow">Можно · Лаборатория главной и чата</p>
          <h1 className="hm-h1">Спокойный голубо-зелёный свет и больше воздуха вокруг глаз</h1>
          <p className="hm-lead">
            Вернул компактный размер Кэи, сделал сами глаза чуть меньше — вокруг них стало больше мягкого цвета. Попробуй три ступени насыщенности голубого с зелёным.
          </p>
        </div>

        <div className="hm-controls-grid">
          <div className="hm-control-group">
            <span className="hm-control-label">Насыщенность:</span>
            <div className="hm-seg" role="group" aria-label="Насыщенность">
              {SATURATION_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={saturation === item.id}
                  onClick={() => setSaturation(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="hm-control-group">
            <span className="hm-control-label">Экран:</span>
            <div className="hm-seg" role="group" aria-label="Выбор экрана">
              <button
                type="button"
                aria-pressed={view === "home"}
                onClick={() => { setView("home"); setManualMood(undone ? "undone" : "calm"); }}
              >
                Главная
              </button>
              <button
                type="button"
                aria-pressed={view === "chat"}
                onClick={() => { setView("chat"); setChatThinking(false); setManualMood(confirmed ? "happy" : "calm"); }}
              >
                Чат («Можно купить?»)
              </button>
            </div>
          </div>

          <div className="hm-control-group">
            <span className="hm-control-label">Кэи:</span>
            <div className="hm-seg" role="group" aria-label="Эмоция Кэи">
              <button type="button" aria-pressed={view === "home" && (effectiveMood === "calm" || effectiveMood === "typing")} onClick={() => selectMood("calm")}>
                Спокойно
              </button>
              <button type="button" aria-pressed={view === "home" && effectiveMood === "listening"} onClick={() => selectMood("listening")}>
                Слушает
              </button>
              <button type="button" aria-pressed={view === "home" && effectiveMood === "thinking"} onClick={() => selectMood("thinking")}>
                Думает
              </button>
              <button type="button" aria-pressed={view === "home" && effectiveMood === "happy"} onClick={() => selectMood("happy")}>
                Можно!
              </button>
              <button type="button" aria-pressed={view === "home" && effectiveMood === "undone"} onClick={() => selectMood("undone")}>
                Отменено
              </button>
            </div>
          </div>

          <div className="hm-control-group">
            <span className="hm-control-label">Навигация:</span>
            <div className="hm-seg" role="group" aria-label="Паттерн навигации">
              <button type="button" aria-pressed={navPattern === "ios26"} onClick={() => setNavPattern("ios26")}>
                iOS 26 Стекло
              </button>
              <button type="button" aria-pressed={navPattern === "split"} onClick={() => setNavPattern("split")}>
                iOS 26 Разделённый
              </button>
              <button type="button" aria-pressed={navPattern === "notabs"} onClick={() => setNavPattern("notabs")}>
                Без таббара
              </button>
              <button type="button" aria-pressed={navPattern === "apple"} onClick={() => setNavPattern("apple")}>
                Классический iOS
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="hm-stage" aria-label="Предпросмотр iPhone">
        <div
          className="hm-phone"
          data-mood={effectiveMood}
          data-view={view}
          data-saturation={saturation}
        >
          <div className="hm-light" aria-hidden="true">
            <i className="hm-light__a" />
            <i className="hm-light__b" />
            <i className="hm-light__c" />
          </div>

          <div className="hm-status">
            <span>9:41</span>
            <div className="hm-island" aria-hidden="true" />
            <div className="hm-status-icons" aria-hidden="true">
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

          {view === "home" ? (
            <>
              <div className="hm-body">
                <div className={`hm-top-row${navPattern === "notabs" ? " hm-top-row--split" : ""}`}>
                  {navPattern === "notabs" && (
                    <button type="button" className="hm-top-circle" aria-label="Счета и кармашки">
                      <SFIcon name="accounts" filled={false} />
                    </button>
                  )}

                  <button type="button" className="hm-top-pill" aria-label="Сегодня можно примерно 1 200 рублей">
                    <span>Сегодня можно <strong>~1&nbsp;200&nbsp;₽</strong></span>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>

                  {navPattern === "notabs" && (
                    <button type="button" className="hm-top-circle" aria-label="Профиль и история">
                      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
                        <path d="M5 8h14M5 12h10M5 16h14" />
                      </svg>
                    </button>
                  )}
                </div>

                <div className="hm-center">
                  <KeiFluidDot mood={effectiveMood} size={116} onTap={handleKeiTap} />
                  <div className="hm-greeting">
                    <h2>{copy.title}</h2>
                    <p>{copy.subtitle}</p>
                  </div>
                </div>

                <div className={`hm-bottom${navPattern === "notabs" ? " hm-bottom--notabs" : ""}`}>
                  <article className="hm-event" data-undone={undone} aria-label="Последнее действие Кэи">
                    <div className="hm-event__copy">
                      <p className="hm-event__title">
                        {undone ? "Вернула 25\u00a0000\u00a0₽ на счёт" : "Аренда 25\u00a0000\u00a0₽ под 13%"}
                      </p>
                      <p className="hm-event__meta">
                        {undone ? "Перевод отменён" : "До 1 ноября · +134\u00a0₽"}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="hm-event__btn"
                      data-undone={undone}
                      onClick={toggleUndoHome}
                    >
                      {undone ? "Вернуть" : "Отменить"}
                    </button>
                  </article>

                  <div className="hm-composer">
                    <div className="hm-input-wrap">
                      {draft.length === 0 && (
                        <span className="hm-rotating-ph" data-visible={promptVisible} aria-hidden="true">
                          {effectiveMood === "listening" ? "Говори…" : ROTATING_PROMPTS[promptIndex]}
                        </span>
                      )}
                      <input
                        type="text"
                        aria-label="Спроси Кэи"
                        value={draft}
                        onChange={(e) => {
                          if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
                          setManualMood("calm");
                          setDraft(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSendHome();
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      className="hm-mic"
                      aria-label="Голосовой ввод"
                      aria-pressed={effectiveMood === "listening"}
                      onClick={toggleMic}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="9" y="3.5" width="6" height="11" rx="3" />
                        <path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="hm-send"
                      aria-label="Отправить"
                      onClick={handleSendHome}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 19V5M6 11l6-6 6 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {navPattern === "ios26" && (
                <nav className="hm-nav-glass-wrap" aria-label="Навигация iOS 26 Liquid Glass">
                  <div className="hm-nav-glass">
                    <div
                      className="hm-glass-lens"
                      style={{ transform: `translateX(${activeTabIndex4 * 100}%)` }}
                      aria-hidden="true"
                    />
                    {TAB_ITEMS.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          className={`hm-glass-tab${active ? " hm-glass-tab--active" : ""}`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setActiveTab(tab.id)}
                        >
                          <SFIcon name={tab.id} filled={active} />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </nav>
              )}

              {navPattern === "split" && (
                <nav className="hm-nav-split" aria-label="Разделённая навигация iOS 26">
                  <div className="hm-nav-glass hm-nav-glass--3">
                    <div
                      className="hm-glass-lens"
                      style={{ transform: `translateX(${activeTabIndex3 * 100}%)` }}
                      aria-hidden="true"
                    />
                    {TAB_ITEMS.slice(0, 3).map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          className={`hm-glass-tab${active ? " hm-glass-tab--active" : ""}`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setActiveTab(tab.id)}
                        >
                          <SFIcon name={tab.id} filled={active} />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="hm-nav-split__orb"
                    aria-label="Профиль и настройки"
                    onClick={() => setActiveTab("more")}
                  >
                    <SFIcon name="more" filled={activeTab === "more"} />
                  </button>
                </nav>
              )}

              {navPattern === "apple" && (
                <nav className="hm-nav-apple" aria-label="Классический таббар iOS">
                  {TAB_ITEMS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        className={`hm-apple-tab${active ? " hm-apple-tab--active" : ""}`}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <SFIcon name={tab.id} filled={active} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </>
          ) : (
            /* ---------- CHAT SCREEN ("Можно купить?") ---------- */
            <div className="hm-body">
              <header className="hm-chat-header">
                <button
                  type="button"
                  className="hm-top-circle"
                  aria-label="Назад на главную"
                  onClick={() => { setView("home"); setManualMood("calm"); }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                </button>

                <div className="hm-chat-id">
                  <KeiFluidDot mood={effectiveMood} size={32} />
                  <div className="hm-chat-id__copy">
                    <strong>Кэи</strong>
                    <small>{chatThinking ? "думает…" : effectiveMood === "undone" ? "вернула" : "на связи"}</small>
                  </div>
                </div>

                <span className="hm-chat-daily">{confirmed ? `${selectedOpt.dailyNum}/д` : "~1 200 ₽/д"}</span>
              </header>

              <div className="hm-chat-scroll">
                <div className="hm-msg-user">{chatQuery}</div>

                {chatThinking && extraMessages.length === 0 ? (
                  <div className="hm-msg-thinking">
                    <KeiFluidDot mood="thinking" size={24} showEyes={false} />
                    <span>Проверяю свободные деньги и цели…</span>
                  </div>
                ) : (
                  <div className="hm-msg-kei">
                    <h2 className="hm-msg-kei__headline">
                      {confirmed ? "Готово, записала" : chatPostponed ? "Отложила на потом" : selectedOpt.verdictTitle}
                    </h2>
                    <p className="hm-msg-kei__text">
                      {confirmed
                        ? `Списала 5 000 ₽ (${selectedOpt.title}). До зарплаты остаётся ${selectedOpt.dailyNum} в день.`
                        : chatPostponed
                          ? "Деньги не трогала. Напомню про кроссовки ближе к зарплате."
                          : selectedOpt.verdictBody}
                    </p>

                    {confirmed ? (
                      <div className="hm-receipt-card">
                        <div className="hm-event__copy">
                          <p className="hm-event__title">Кроссовки · −5&nbsp;000&nbsp;₽</p>
                          <p className="hm-event__meta">Осталось {selectedOpt.dailyNum}/д</p>
                        </div>
                        <button type="button" className="hm-event__btn" onClick={handleUndoPurchase}>
                          Отменить
                        </button>
                      </div>
                    ) : !chatPostponed ? (
                      <div className="hm-decision-card" role="radiogroup" aria-label="Откуда списать 5 000 ₽">
                        <p className="hm-decision-label">Откуда списать 5 000 ₽</p>

                        {PURCHASE_OPTIONS.map((opt) => {
                          const checked = selectedOptId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={checked}
                              className="hm-opt"
                              onClick={() => setSelectedOptId(opt.id)}
                            >
                              <span className="hm-opt__radio" aria-hidden="true">
                                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                                  <path d="M2.2 6.2l2.6 2.6 5-5.2" stroke="#121413" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </span>
                              <span className="hm-opt__body">
                                <span className="hm-opt__title">{opt.title}</span>
                                <span className={`hm-opt__meta${opt.warn ? " hm-opt__meta--warn" : ""}`}>{opt.meta}</span>
                              </span>
                              <span className={`hm-opt__daily${opt.warn ? " hm-opt__daily--warn" : ""}`}>{opt.daily}</span>
                            </button>
                          );
                        })}

                        <div className="hm-decision-actions">
                          <button type="button" className="hm-cta-lg" onClick={handleConfirmPurchase}>
                            Беру за 5&nbsp;000&nbsp;₽
                          </button>
                          <div className="hm-cta-row">
                            <button
                              type="button"
                              className="hm-cta-sec"
                              onClick={() => setChatPostponed(true)}
                            >
                              Отложить
                            </button>
                            <button
                              type="button"
                              className="hm-cta-ghost"
                              onClick={() => { setView("home"); setManualMood("calm"); }}
                            >
                              Не сейчас
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <button type="button" className="hm-event__btn" onClick={() => setChatPostponed(false)}>
                          Вернуть варианты
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {extraMessages.map((msg) =>
                  msg.role === "user" ? (
                    <div key={msg.id} className="hm-msg-user">{msg.text}</div>
                  ) : (
                    <div key={msg.id} className="hm-msg-kei">
                      <p className="hm-msg-kei__text hm-msg-kei__text--ink">{msg.text}</p>
                    </div>
                  )
                )}

                {chatThinking && extraMessages.length > 0 && (
                  <div className="hm-msg-thinking">
                    <KeiFluidDot mood="thinking" size={22} showEyes={false} />
                    <span>Думаю…</span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              <div className="hm-bottom hm-bottom--notabs">
                <div className="hm-composer">
                  <div className="hm-input-wrap">
                    {draft.length === 0 && (
                      <span className="hm-rotating-ph" data-visible="true" aria-hidden="true">
                        Уточнить или спросить ещё…
                      </span>
                    )}
                    <input
                      type="text"
                      aria-label="Написать Кэи"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSendChat();
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="hm-mic"
                    aria-label="Голосовой ввод"
                    aria-pressed={effectiveMood === "listening"}
                    onClick={toggleMic}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="9" y="3.5" width="6" height="11" rx="3" />
                      <path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="hm-send"
                    aria-label="Отправить"
                    onClick={handleSendChat}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 19V5M6 11l6-6 6 6" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="hm-home-bar" aria-hidden="true"><span /></div>
        </div>
      </section>

      <p className="hm-caption">
        Внутри чата можно переключать варианты списания, нажать «Беру за 5 000 ₽», отменить списание или задать уточняющий вопрос.
      </p>
    </main>
  );
}
