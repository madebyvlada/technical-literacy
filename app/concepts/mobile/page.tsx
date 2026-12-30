"use client";

import { useEffect, useRef, useState } from "react";
import {
  ActionEventCard,
  ChatHistoryDrawer,
  ComposerBar,
  KeiButterfly,
  LiquidGlassTabBar,
  LivingLightSky,
  PurchaseDecisionCard,
  ReceiptCard,
  type ChatMessage,
  type ChatThread,
  type KeiMood,
  type PurchaseOption,
  type TabId,
} from "../mozhno-kit";
import "../mozhno-kit/tokens.css";
import "../mozhno-kit/components.css";
import "./mobile.css";

type MobileView = "home" | "chat" | "accounts";

type LocalDeferred = {
  id: string;
  title: string;
  amount: string;
  query: string;
};

const numFmt = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
function fmtRub(value: number) {
  return `${numFmt.format(Math.max(0, Math.round(value)))}\u00a0₽`;
}

const ROTATING_PROMPTS = [
  "Можно кроссовки за 5 000 ₽?",
  "Хватит до зарплаты?",
  "Отложим на отпуск?",
  "Спроси Кэи…",
];

const PURCHASE_OPTIONS: PurchaseOption[] = [
  {
    id: "mixed",
    title: "2 000 «На себя» + 3 000 «Свободно»",
    meta: "Цели не сдвинутся",
    daily: "~1 000 ₽/д",
    dailyNum: "~1 000 ₽",
    verdictTitle: "Можно, цели на месте",
    verdictBody:
      "Выбери, откуда списать 5 000 ₽ — сразу покажу, сколько останется на каждый день до зарплаты.",
  },
  {
    id: "free",
    title: "Всё из «Свободно»",
    meta: "В «На себя» останется 2 000 ₽",
    daily: "~870 ₽/д",
    dailyNum: "~870 ₽",
    verdictTitle: "Можно из «Свободно»",
    verdictBody:
      "Личные деньги не тронем, но дневной бюджет станет заметно плотнее до конца периода.",
  },
  {
    id: "vacation",
    title: "3 000 «Отпуск» + 2 000 «На себя»",
    meta: "Отпуск сдвинется на месяц",
    daily: "~1 200 ₽/д",
    dailyNum: "~1 200 ₽",
    warn: true,
    verdictTitle: "Можно, но сдвинет отпуск",
    verdictBody:
      "На день останется привычная сумма, но цель «Отпуск» отложится примерно на один месяц.",
  },
];

const MOOD_COPY: Record<KeiMood, { title: string; subtitle: string }> = {
  calm: { title: "Доброе утро, Аня", subtitle: "Аренда и отпуск на месте" },
  typing: { title: "Доброе утро, Аня", subtitle: "Напиши сумму — проверю до оплаты" },
  listening: { title: "Слушаю тебя", subtitle: "Скажи, что хочешь купить или проверить" },
  thinking: { title: "Сейчас прикину…", subtitle: "Смотрю свободные деньги и цели" },
  happy: { title: "Можно смело", subtitle: "Цели не сдвинутся · останется ~1 000 ₽ в день" },
  undone: { title: "Хорошо, вернула", subtitle: "Перевод отменён, деньги снова на счёте" },
};

const INITIAL_THREADS: ChatThread[] = [
  {
    id: "sneakers",
    group: "Сегодня",
    title: "Кроссовки за 5\u00a0000\u00a0₽",
    preview: "Можно, цели на месте",
    query: "Можно кроссовки за 5 000 ₽?",
    headline: "Можно, цели на месте",
    body: "Выбери, откуда списать 5 000 ₽ — сразу покажу, сколько останется на каждый день до зарплаты.",
    interactivePurchase: true,
  },
  {
    id: "salary",
    group: "Вчера",
    title: "Хватит до зарплаты?",
    preview: "Да, остаётся ~1\u00a0200\u00a0₽ в день",
    query: "Хватит до зарплаты?",
    headline: "Да, спокойно",
    body: "Аренду 25 000 ₽ уже перевела под 13%. До зарплаты остаётся около 1 200 ₽ на каждый день.",
  },
  {
    id: "vacation",
    group: "Вчера",
    title: "Накопить на отпуск к июню",
    preview: "По 6\u00a0000\u00a0₽ с каждой зарплаты",
    query: "Успею накопить на отпуск к июню?",
    headline: "Успеем к июню",
    body: "Сейчас в кармашке 6 000 ₽ из 30 000 ₽. Если откладывать по 6 000 ₽ в день зарплаты, сумма соберётся вовремя.",
  },
  {
    id: "subs",
    group: "На прошлой неделе",
    title: "Подписки за октябрь",
    preview: "Нашла 2 редкие на 690\u00a0₽",
    query: "Есть ли лишние подписки?",
    headline: "Две подписки почти не открывались",
    body: "Музыка и облако списались на 690 ₽, но ты ими почти не пользовалась. Могу напомнить перед следующим списанием.",
  },
];

const INITIAL_DEFERRED: LocalDeferred[] = [
  {
    id: "sony",
    title: "Наушники Sony",
    amount: "8\u00a0900\u00a0₽",
    query: "Можно наушники Sony за 8 900 ₽?",
  },
];

function LockIcon() {
  return (
    <svg
      className="mb-lock"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Защищён"
    >
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8.2 11V8a3.8 3.8 0 1 1 7.6 0v3" />
    </svg>
  );
}

export default function MobilePrototypePage() {
  const [view, setView] = useState<MobileView>("home");
  const [activeTab, setActiveTab] = useState<TabId>("kei");
  const [manualMood, setManualMood] = useState<KeiMood>("calm");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [draft, setDraft] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);
  const [promptVisible, setPromptVisible] = useState(true);

  const [rentUndone, setRentUndone] = useState(false);
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState("sneakers");
  const [selectedOptId, setSelectedOptId] = useState("mixed");
  const [confirmedOptId, setConfirmedOptId] = useState<string | null>(null);
  const [chatPostponed, setChatPostponed] = useState(false);
  const [chatThinking, setChatThinking] = useState(false);
  const [extraMessages, setExtraMessages] = useState<ChatMessage[]>([]);
  const [deferredItems, setDeferredItems] = useState<LocalDeferred[]>(INITIAL_DEFERRED);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const selectedOpt = PURCHASE_OPTIONS.find((o) => o.id === selectedOptId) ?? PURCHASE_OPTIONS[0];
  const isPurchaseThread = Boolean(activeThread.interactivePurchase);

  // Live balances synchronized between Chat purchase confirmation and Accounts view
  const confirmed = confirmedOptId !== null;
  const freeAmount =
    confirmedOptId === "mixed" ? 15000 : confirmedOptId === "free" ? 13000 : 18000;
  const personalAmount =
    confirmedOptId === "mixed" || confirmedOptId === "vacation" ? 0 : 2000;
  const vacationAmount = confirmedOptId === "vacation" ? 3000 : 6000;
  const vacationPct = Math.round((vacationAmount / 30000) * 100);
  const totalBalance = 25000 + freeAmount + personalAmount + vacationAmount + 7300 + 3600 + 1290;
  const protectedBalance = 25000 + vacationAmount + 3600 + 1290;
  const dailyBudget =
    confirmedOptId === "mixed"
      ? 1000
      : confirmedOptId === "free"
        ? 870
        : 1200;

  // Cycle placeholder prompts quietly on Home
  useEffect(() => {
    if (view !== "home" || draft.length > 0 || inputFocused || manualMood === "listening") return;
    const id = setInterval(() => {
      setPromptVisible(false);
      setTimeout(() => {
        setPromptIdx((prev) => (prev + 1) % ROTATING_PROMPTS.length);
        setPromptVisible(true);
      }, 220);
    }, 3400);
    return () => clearInterval(id);
  }, [view, draft.length, inputFocused, manualMood]);

  // Internal chat scroll only (never scrollIntoView ancestor)
  useEffect(() => {
    if (view !== "chat") return;
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [view, extraMessages.length, chatThinking, confirmedOptId, chatPostponed]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  const effectiveMood: KeiMood =
    manualMood === "listening" || manualMood === "thinking" || manualMood === "happy" || manualMood === "undone"
      ? manualMood
      : inputFocused || draft.trim().length > 0
        ? "typing"
        : "calm";

  const copy = MOOD_COPY[effectiveMood];

  function openChatWithQuery(query: string, reuseSneakers = false) {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setDrawerOpen(false);
    setExtraMessages([]);
    setDraft("");
    setChatPostponed(false);

    if (reuseSneakers || /кроссовк/i.test(query)) {
      setActiveThreadId("sneakers");
    } else {
      const id = `custom-${Date.now()}`;
      const newThread: ChatThread = {
        id,
        group: "Сегодня",
        title: query.length > 26 ? `${query.slice(0, 26)}…` : query,
        preview: "Смотрю свободные деньги…",
        query,
        headline: "Прикинула по бюджету",
        body: `Свободно сейчас ${fmtRub(freeAmount)}, защищено ${fmtRub(protectedBalance)}. Цели на месте — до зарплаты остаётся ~${fmtRub(dailyBudget)} в день.`,
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(id);
    }

    setView("chat");
    setActiveTab("kei");
    setChatThinking(true);
    setManualMood("thinking");

    replyTimerRef.current = setTimeout(() => {
      setChatThinking(false);
      setManualMood("calm");
    }, 620);
  }

  function handleSendHome() {
    const q = draft.trim() || ROTATING_PROMPTS[promptIdx];
    const text = q === "Спроси Кэи…" ? "Можно кроссовки за 5 000 ₽?" : q;
    openChatWithQuery(text, /кроссовк/i.test(text));
  }

  function handleSendChat() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setChatThinking(true);
    setManualMood("thinking");
    const userId = Date.now();
    setExtraMessages((prev) => [...prev, { id: userId, role: "user", text }]);

    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      setChatThinking(false);
      setManualMood("calm");
      setExtraMessages((prev) => [
        ...prev,
        {
          id: userId + 1,
          role: "kei",
          text: `Свободных денег ${fmtRub(freeAmount)}, защищённые цели не трогаем. На день остаётся ~${fmtRub(dailyBudget)}.`,
        },
      ]);
    }, 650);
  }

  function handleConfirmPurchase() {
    setConfirmedOptId(selectedOptId);
    setManualMood("happy");
    setThreads((prev) =>
      prev.map((t) =>
        t.id === "sneakers"
          ? { ...t, preview: `Списано 5\u00a0000\u00a0₽ · ${selectedOpt.daily}` }
          : t
      )
    );
  }

  function handleUndoPurchase() {
    setConfirmedOptId(null);
    setManualMood("undone");
    setThreads((prev) =>
      prev.map((t) => (t.id === "sneakers" ? { ...t, preview: "Покупка отменена" } : t))
    );
  }

  function handlePostponeCurrent() {
    setChatPostponed(true);
    setDeferredItems((prev) =>
      prev.some((item) => item.id === "sneakers")
        ? prev
        : [
            {
              id: "sneakers",
              title: "Кроссовки",
              amount: "5\u00a0000\u00a0₽",
              query: "Можно кроссовки за 5 000 ₽?",
            },
            ...prev,
          ]
    );
  }

  function handleTabSelect(tab: TabId) {
    setActiveTab(tab);
    setDrawerOpen(false);
    if (tab === "accounts") {
      setView("accounts");
    } else if (tab === "kei") {
      setView("home");
      setManualMood(rentUndone ? "undone" : "calm");
    }
  }

  function handleMicToggle() {
    setManualMood((prev) => (prev === "listening" ? "calm" : "listening"));
  }

  return (
    <main className="mb-root mz-system">
      <div className="mb-viewport mz-phone" data-mood={effectiveMood} data-view={view}>
        <LivingLightSky />

        {view === "home" ? (
          <div className="mb-home">
            <header className="mb-home-header">
              <button
                type="button"
                className="mb-bare-icon-btn"
                aria-label="Диалоги с Кэи"
                onClick={() => setDrawerOpen(true)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 9h16M4 15.5h10" />
                </svg>
              </button>
            </header>

            <div className="mb-center">
              <KeiButterfly
                mood={effectiveMood}
                size={196}
                onTap={() => setManualMood((m) => (m === "happy" ? "calm" : "happy"))}
              />
              <div className="mb-greeting">
                <h1>{copy.title}</h1>
                <p>{copy.subtitle}</p>
              </div>
            </div>

            <div className="mb-bottom">
              <ActionEventCard
                title={rentUndone ? "Вернула 25\u00a0000\u00a0₽ на счёт" : "Аренда 25\u00a0000\u00a0₽ под 13%"}
                meta={rentUndone ? "Перевод отменён" : "До 1 ноября · +134\u00a0₽"}
                buttonLabel={rentUndone ? "Вернуть" : "Отменить"}
                undone={rentUndone}
                onAction={() => {
                  const next = !rentUndone;
                  setRentUndone(next);
                  setManualMood(next ? "undone" : "calm");
                }}
              />

              <ComposerBar
                value={draft}
                onChange={(next) => {
                  setManualMood("calm");
                  setDraft(next);
                }}
                onFocus={() => {
                  setInputFocused(true);
                  if (manualMood === "listening") setManualMood("calm");
                }}
                onBlur={() => setInputFocused(false)}
                onSend={handleSendHome}
                onMicToggle={handleMicToggle}
                isListening={manualMood === "listening"}
                isFocused={inputFocused}
                placeholderText={ROTATING_PROMPTS[promptIdx]}
                placeholderVisible={promptVisible}
              />
            </div>

            <div className="mb-tabbar">
              <LiquidGlassTabBar activeTab={activeTab} onSelect={handleTabSelect} />
            </div>
          </div>
        ) : view === "chat" ? (
          <div className="mb-chat">
            <header className="mb-chat-header">
              <button
                type="button"
                className="mb-top-circle"
                aria-label="Назад на главную"
                onClick={() => {
                  setView("home");
                  setActiveTab("kei");
                  setManualMood(rentUndone ? "undone" : "calm");
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M15 6l-6 6 6 6" />
                </svg>
              </button>

              <div className="mb-chat-title-pill">
                <strong>Кэи</strong>
                <small>
                  {chatThinking ? "думает…" : effectiveMood === "undone" ? "вернула" : "на связи"}
                </small>
              </div>

              <div className="mb-chat-avatar" aria-label="Аватар Кэи">
                <KeiButterfly mood={effectiveMood} size={42} />
              </div>
            </header>

            <div ref={chatScrollRef} className="mb-chat-scroll">
              <div className="mb-chat-date">{activeThread.group}</div>
              <div className="mb-msg-user">{activeThread.query}</div>

              {chatThinking && extraMessages.length === 0 ? (
                <div className="mb-msg-thinking">
                  <KeiButterfly mood="thinking" size={30} />
                  <span>Проверяю свободные деньги и цели…</span>
                </div>
              ) : isPurchaseThread ? (
                <div className="mb-msg-kei">
                  <h2 className="mb-msg-kei__headline">
                    {confirmed
                      ? "Готово, записала"
                      : chatPostponed
                        ? "Отложила на потом"
                        : selectedOpt.verdictTitle}
                  </h2>
                  <p className="mb-msg-kei__text">
                    {confirmed
                      ? `Списала 5 000 ₽ (${selectedOpt.title}). До зарплаты остаётся ${selectedOpt.dailyNum} в день.`
                      : chatPostponed
                        ? "Деньги не трогала. Сохранила покупку в «Счета» — напомню ближе к зарплате."
                        : selectedOpt.verdictBody}
                  </p>

                  {confirmed ? (
                    <ReceiptCard
                      title="Кроссовки · −5\u00a0000\u00a0₽"
                      meta={`Осталось ${selectedOpt.dailyNum}/д`}
                      onUndo={handleUndoPurchase}
                    />
                  ) : !chatPostponed ? (
                    <PurchaseDecisionCard
                      options={PURCHASE_OPTIONS}
                      selectedId={selectedOptId}
                      onSelect={setSelectedOptId}
                      onConfirm={handleConfirmPurchase}
                      onPostpone={handlePostponeCurrent}
                      onDismiss={() => {
                        setView("home");
                        setActiveTab("kei");
                        setManualMood("calm");
                      }}
                    />
                  ) : (
                    <div>
                      <button
                        type="button"
                        className="mz-event__btn"
                        onClick={() => setChatPostponed(false)}
                      >
                        Вернуть варианты
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-msg-kei">
                  <h2 className="mb-msg-kei__headline">{activeThread.headline}</h2>
                  <p className="mb-msg-kei__text mb-msg-kei__text--ink">{activeThread.body}</p>
                </div>
              )}

              {extraMessages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="mb-msg-user">
                    {msg.text}
                  </div>
                ) : (
                  <div key={msg.id} className="mb-msg-kei">
                    <p className="mb-msg-kei__text mb-msg-kei__text--ink">{msg.text}</p>
                  </div>
                )
              )}

              {chatThinking && extraMessages.length > 0 ? (
                <div className="mb-msg-thinking">
                  <KeiButterfly mood="thinking" size={28} />
                  <span>Думаю…</span>
                </div>
              ) : null}
            </div>

            <div className="mb-chat-composer">
              <ComposerBar
                value={draft}
                onChange={setDraft}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onSend={handleSendChat}
                onMicToggle={handleMicToggle}
                isListening={manualMood === "listening"}
                isFocused={inputFocused}
                placeholderText="Напиши Кэи…"
                ariaLabel="Сообщение Кэи"
              />
            </div>
          </div>
        ) : (
          <div className="mb-acc">
            <header className="mb-acc-head">
              <h1 className="mb-acc-title">Счета</h1>
              <button
                type="button"
                className="mb-acc-plus"
                aria-label="Новый кармашек"
                onClick={() => openChatWithQuery("Помоги создать новый кармашек")}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </header>

            <div className="mb-acc-scroll">
              {/* Block 1: Hero Account Card */}
              <section className="mb-hero" aria-label="Баланс счёта">
                <div className="mb-hero__top">
                  <span className="mb-hero__label">Всего на счёте</span>
                  <span className="mb-hero__pill">~{fmtRub(dailyBudget)}/день</span>
                </div>
                <div className="mb-hero__sum">{fmtRub(totalBalance)}</div>
                <p className="mb-hero__meta">
                  15 дней до зарплаты · Защищено {fmtRub(protectedBalance)}
                </p>
                <div className="mb-hero__actions">
                  <button
                    type="button"
                    className="mb-btn mb-btn--primary"
                    onClick={() => openChatWithQuery("Хочу пополнить счёт")}
                  >
                    Пополнить
                  </button>
                  <button
                    type="button"
                    className="mb-btn mb-btn--secondary"
                    onClick={() => openChatWithQuery("Помоги переложить между кармашками")}
                  >
                    Переложить
                  </button>
                </div>
              </section>

              {/* Block 2: Unified Bento + Tactile Envelope Pockets */}
              <section className="mb-sec" aria-label="Кармашки">
                <div className="mb-sec__head">
                  <h2 className="mb-sec__title">Кармашки</h2>
                  <span className="mb-sec__count">7 кармашков</span>
                </div>

                <div className="mb-bento">
                  {/* Row 1 Left: Свободно (Lime Envelope) */}
                  <button type="button" className="mb-env">
                    <div
                      className="mb-env__back"
                      style={{ background: "var(--mz-tint-lime-back)" }}
                      aria-hidden="true"
                    />
                    <div
                      className="mb-env__sheet"
                      style={{ background: "var(--mz-tint-lime-tab)" }}
                      aria-hidden="true"
                    >
                      <span className="mb-env__tag" style={{ color: "var(--mz-ink-lime)" }}>
                        Можно тратить
                      </span>
                    </div>
                    <div className="mb-env__flap-wrap">
                      <svg
                        className="mb-env__flap-svg"
                        viewBox="0 0 194 114"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0.5,16 Q0.5,0.5 16,0.5 L62,0.5 C73,0.5 77.5,14 97,14 C116.5,14 121,0.5 132,0.5 L178,0.5 Q193.5,0.5 193.5,16 L193.5,91.5 Q193.5,113.5 171.5,113.5 L22.5,113.5 Q0.5,113.5 0.5,91.5 Z"
                          fill="#FFFFFF"
                          stroke="rgba(18, 20, 19, 0.085)"
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <div className="mb-env__content">
                        <div className="mb-env__top">
                          <span className="mb-env__name">Свободно</span>
                        </div>
                        <div className="mb-env__bottom">
                          <span className="mb-env__val">{fmtRub(freeAmount)}</span>
                          <span className="mb-env__sub">На каждый день</span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Row 1 Right: Аренда (Sky Envelope) */}
                  <button type="button" className="mb-env">
                    <div
                      className="mb-env__back"
                      style={{ background: "var(--mz-tint-sky-back)" }}
                      aria-hidden="true"
                    />
                    <div
                      className="mb-env__sheet"
                      style={{ background: "var(--mz-tint-sky-tab)" }}
                      aria-hidden="true"
                    >
                      <span className="mb-env__tag" style={{ color: "var(--mz-ink-sky)" }}>
                        {rentUndone ? "На основном" : "13% · защита"}
                      </span>
                    </div>
                    <div className="mb-env__flap-wrap">
                      <svg
                        className="mb-env__flap-svg"
                        viewBox="0 0 194 114"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0.5,16 Q0.5,0.5 16,0.5 L62,0.5 C73,0.5 77.5,14 97,14 C116.5,14 121,0.5 132,0.5 L178,0.5 Q193.5,0.5 193.5,16 L193.5,91.5 Q193.5,113.5 171.5,113.5 L22.5,113.5 Q0.5,113.5 0.5,91.5 Z"
                          fill="#FFFFFF"
                          stroke="rgba(18, 20, 19, 0.085)"
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <div className="mb-env__content">
                        <div className="mb-env__top">
                          <span className="mb-env__name">Аренда</span>
                          <LockIcon />
                        </div>
                        <div className="mb-env__bottom">
                          <span className="mb-env__val">25&nbsp;000&nbsp;₽</span>
                          <span className="mb-env__sub">
                            {rentUndone ? "Перевод отменён" : "до 1 ноя · +134\u00a0₽"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Row 2 Full Width: Отпуск (Panoramic Goal Envelope) */}
                  <button type="button" className="mb-env mb-env--wide">
                    <div
                      className="mb-env__back"
                      style={{ background: "#d1ec80" }}
                      aria-hidden="true"
                    />
                    <div
                      className="mb-env__sheet"
                      style={{ background: "var(--mz-tint-lime-soft)" }}
                      aria-hidden="true"
                    >
                      <span className="mb-env__tag" style={{ color: "var(--mz-ink-lime)" }}>
                        Цель · {vacationPct}%
                      </span>
                      <span className="mb-env__tag mb-env__tag--right" style={{ color: "var(--mz-ink-lime)" }}>
                        к 1 июня
                      </span>
                    </div>
                    <div className="mb-env__flap-wrap">
                      <svg
                        className="mb-env__flap-svg"
                        viewBox="0 0 400 102"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M0.5,16 Q0.5,0.5 16,0.5 L164,0.5 C175.5,0.5 180.5,13.5 200,13.5 C219.5,13.5 224.5,0.5 236,0.5 L384,0.5 Q399.5,0.5 399.5,16 L399.5,79.5 Q399.5,101.5 377.5,101.5 L22.5,101.5 Q0.5,101.5 0.5,79.5 Z"
                          fill="#FFFFFF"
                          stroke="rgba(18, 20, 19, 0.085)"
                          strokeWidth="1"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <div className="mb-env__content">
                        <div className="mb-env__top">
                          <span className="mb-env__name-wrap">
                            <span className="mb-env__name">Отпуск</span>
                            <LockIcon />
                          </span>
                          <span className="mb-env__target">из 30&nbsp;000&nbsp;₽</span>
                        </div>
                        <div className="mb-env__bottom">
                          <span className="mb-env__val">{fmtRub(vacationAmount)}</span>
                          <div className="mb-progress" aria-label={`Прогресс ${vacationPct}%`}>
                            <div className="mb-progress__fill" style={{ width: `${vacationPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Row 3: Porcelain Bento Tiles (Еда & На себя) */}
                  <div className="mb-tile mb-tile--sm">
                    <div className="mb-tile__top">
                      <span className="mb-tile__name">Еда</span>
                    </div>
                    <div className="mb-tile__bottom">
                      <span className="mb-tile__val">7&nbsp;300&nbsp;₽</span>
                      <div className="mb-tile__foot">
                        <span className="mb-tile__sub">На 15 дней</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-tile mb-tile--sm">
                    <div className="mb-tile__top">
                      <span className="mb-tile__name">На себя</span>
                    </div>
                    <div className="mb-tile__bottom">
                      <span className="mb-tile__val">{fmtRub(personalAmount)}</span>
                      <div className="mb-tile__foot">
                        <span className="mb-tile__sub">
                          {personalAmount === 0 ? "Потрачено" : "Кофе и мелочи"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Porcelain Bento Tiles (Подарки & Подписки — locked shared baseline) */}
                  <div className="mb-tile mb-tile--md">
                    <div className="mb-tile__top">
                      <span className="mb-tile__name">Подарки</span>
                      <LockIcon />
                    </div>
                    <div className="mb-tile__bottom">
                      <span className="mb-tile__val">3&nbsp;600&nbsp;₽</span>
                      <div className="mb-tile__foot">
                        <div className="mb-progress mb-progress--thin" aria-label="Прогресс 36%">
                          <div className="mb-progress__fill" style={{ width: "36%" }} />
                        </div>
                        <span className="mb-tile__of">из 10 тыс.</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-tile mb-tile--md">
                    <div className="mb-tile__top">
                      <span className="mb-tile__name">Подписки</span>
                      <LockIcon />
                    </div>
                    <div className="mb-tile__bottom">
                      <span className="mb-tile__val">1&nbsp;290&nbsp;₽</span>
                      <div className="mb-tile__foot">
                        <span className="mb-tile__sub">Списание 5-го</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Block 3: Deferred Purchases */}
              {deferredItems.length > 0 ? (
                <section className="mb-deferred-list" aria-label="Отложенные покупки">
                  {deferredItems.map((item) => (
                    <div key={item.id} className="mb-deferred">
                      <div className="mb-deferred__copy">
                        <span className="mb-deferred__meta">Отложено · {item.amount}</span>
                        <span className="mb-deferred__title">{item.title}</span>
                      </div>
                      <button
                        type="button"
                        className="mb-deferred__btn"
                        onClick={() => openChatWithQuery(item.query, item.id === "sneakers")}
                      >
                        Спросить
                      </button>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>

            <div className="mb-tabbar">
              <LiquidGlassTabBar activeTab={activeTab} onSelect={handleTabSelect} />
            </div>
          </div>
        )}

        <ChatHistoryDrawer
          open={drawerOpen}
          threads={threads}
          activeThreadId={activeThreadId}
          onClose={() => setDrawerOpen(false)}
          onSelectThread={(thread) => {
            setDrawerOpen(false);
            setActiveThreadId(thread.id);
            setExtraMessages([]);
            setChatThinking(false);
            setChatPostponed(false);
            setView("chat");
            setActiveTab("kei");
            setManualMood(thread.interactivePurchase && confirmed ? "happy" : "calm");
          }}
        />
      </div>
    </main>
  );
}
