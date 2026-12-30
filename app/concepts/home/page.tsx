"use client";

import { useEffect, useRef, useState } from "react";
import {
  ActionEventCard,
  ChatHistoryDrawer,
  ComposerBar,
  IOSKeyboard,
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
import "./home.css";

type ScreenView = "home" | "chat";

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
  calm: {
    title: "Доброе утро, Аня",
    subtitle: "Аренда и отпуск на месте",
  },
  typing: {
    title: "Доброе утро, Аня",
    subtitle: "Напиши сумму — проверю до оплаты",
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
};

const KIT_TOKENS = [
  { label: "Главный акцент", hex: "#D4F476" },
  { label: "Сообщения", hex: "#EAF5FF" },
  { label: "Небо (край)", hex: "#7CCBFF" },
  { label: "Лайм (край)", hex: "#C4F576" },
  { label: "Кэи", hex: "#FF5E3A" },
];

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

const KIT_COMPONENTS = [
  "LivingLightSky",
  "KeiButterfly",
  "ActionEventCard",
  "ComposerBar",
  "LiquidGlassTabBar",
  "IOSKeyboard",
  "PurchaseDecisionCard",
  "ChatHistoryDrawer",
];

export default function HomeConceptPage() {
  const [view, setView] = useState<ScreenView>("home");
  const [activeTab, setActiveTab] = useState<TabId>("kei");

  // Shared screen state
  const [manualMood, setManualMood] = useState<KeiMood>("calm");
  const [undone, setUndone] = useState(false);
  const [draft, setDraft] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [promptVisible, setPromptVisible] = useState(true);

  // Chat state
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>("sneakers");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOptId, setSelectedOptId] = useState<string>("mixed");
  const [confirmed, setConfirmed] = useState(false);
  const [chatPostponed, setChatPostponed] = useState(false);
  const [extraMessages, setExtraMessages] = useState<ChatMessage[]>([]);
  const [chatThinking, setChatThinking] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const prevViewRef = useRef<ScreenView>(view);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const isPurchaseThread = Boolean(activeThread.interactivePurchase);

  const selectedOpt = PURCHASE_OPTIONS.find((o) => o.id === selectedOptId) ?? PURCHASE_OPTIONS[0];
  const hasDraft = draft.trim().length > 0;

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
              : hasDraft || keyboardOpen
                ? "typing"
                : "calm"
      : manualMood === "listening"
        ? "listening"
        : hasDraft || keyboardOpen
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
      const justOpened = prevViewRef.current !== "chat";
      const el = chatScrollRef.current;
      if (el) {
        el.scrollTo({ top: el.scrollHeight, behavior: justOpened ? "auto" : "smooth" });
      }
    }
    prevViewRef.current = view;
  }, [extraMessages, chatThinking, confirmed, view]);

  function closeKeyboard() {
    setKeyboardOpen(false);
    setInputFocused(false);
    inputRef.current?.blur();
  }

  function selectMood(next: KeiMood) {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setView("home");
    if (next === "typing") {
      setManualMood("calm");
      setUndone(false);
      setKeyboardOpen(true);
      setInputFocused(true);
      if (!draft.trim()) setDraft("Можно кроссовки за 5 000");
      setTimeout(() => inputRef.current?.focus(), 60);
      return;
    }
    closeKeyboard();
    setDraft("");
    setManualMood(next);
    setUndone(next === "undone");
  }

  function toggleMic() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    if (manualMood === "listening") {
      setManualMood("calm");
    } else {
      closeKeyboard();
      setManualMood("listening");
    }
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
    closeKeyboard();
    setDrawerOpen(false);
    setConfirmed(false);
    setChatPostponed(false);
    setExtraMessages([]);
    setManualMood("calm");

    if (query.toLowerCase().includes("кроссовки")) {
      setActiveThreadId("sneakers");
    } else {
      const id = `thread-${Date.now()}`;
      const newThread: ChatThread = {
        id,
        group: "Сегодня",
        title: query.replace(/\?$/, "").trim(),
        preview: "Цели не сдвинутся",
        query,
        headline: "Сейчас посмотрим",
        body: "Сверила свободные деньги и цели: аренда и отпуск остаются на месте. Можно уточнить сумму или срок прямо здесь.",
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(id);
    }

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
    closeKeyboard();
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

  function handlePostponeCurrent() {
    setChatPostponed(true);
  }

  function handleSelectThread(thread: ChatThread) {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setDrawerOpen(false);
    closeKeyboard();
    setActiveThreadId(thread.id);
    setExtraMessages([]);
    setChatThinking(false);
    if (!thread.interactivePurchase) {
      setConfirmed(false);
      setChatPostponed(false);
      setManualMood("calm");
    } else {
      setManualMood(confirmed ? "happy" : "calm");
    }
    setView("chat");
  }

  function handleKeiTap() {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setManualMood("happy");
    replyTimerRef.current = setTimeout(() => {
      setManualMood(undone ? "undone" : "calm");
    }, 1500);
  }

  function handleKbdKey(ch: string) {
    setManualMood("calm");
    setDraft((prev) => prev + ch);
  }

  function handleKbdBackspace() {
    setDraft((prev) => prev.slice(0, -1));
  }

  const copy = MOOD_COPY[effectiveMood];
  const butterflySize = keyboardOpen ? 124 : 168;

  return (
    <main className="hm-root mz-system">
      <header className="hm-bar">
        <div>
          <p className="hm-eyebrow">Можно · Единая дизайн-система</p>
          <h1 className="hm-h1">Главная и чат на общих токенах и компонентах</h1>
          <p className="hm-lead">
            Все капсулы, кнопки и нижний бар — чистая белая заливка без стекла и прозрачности. Осознанное правило обводок: залитые кнопки и сообщения — без обводки, белые элементы — с тонкой линией.
          </p>
        </div>

        <div className="hm-controls-grid">
          <div className="hm-control-group">
            <span className="hm-control-label">Экран:</span>
            <div className="hm-seg" role="group" aria-label="Выбор экрана">
              <button
                type="button"
                aria-pressed={view === "home"}
                onClick={() => {
                  setView("home");
                  closeKeyboard();
                  setManualMood(undone ? "undone" : "calm");
                }}
              >
                Главная
              </button>
              <button
                type="button"
                aria-pressed={view === "chat"}
                onClick={() => {
                  setView("chat");
                  setDraft("");
                  closeKeyboard();
                  setChatThinking(false);
                  setManualMood(confirmed ? "happy" : "calm");
                }}
              >
                Чат («Можно купить?»)
              </button>
            </div>
          </div>

          <div className="hm-control-group">
            <span className="hm-control-label">Состояние:</span>
            <div className="hm-seg" role="group" aria-label="Состояние интерфейса">
              <button
                type="button"
                aria-pressed={view === "home" && effectiveMood === "calm" && !keyboardOpen}
                onClick={() => selectMood("calm")}
              >
                Спокойно
              </button>
              <button
                type="button"
                aria-pressed={view === "home" && keyboardOpen}
                onClick={() => selectMood("typing")}
              >
                Ввод + клавиатура
              </button>
              <button
                type="button"
                aria-pressed={view === "home" && effectiveMood === "listening"}
                onClick={() => selectMood("listening")}
              >
                Запись голоса
              </button>
              <button
                type="button"
                aria-pressed={view === "home" && effectiveMood === "thinking"}
                onClick={() => selectMood("thinking")}
              >
                Думает
              </button>
              <button
                type="button"
                aria-pressed={view === "home" && effectiveMood === "happy"}
                onClick={() => selectMood("happy")}
              >
                Можно!
              </button>
              <button
                type="button"
                aria-pressed={view === "home" && effectiveMood === "undone"}
                onClick={() => selectMood("undone")}
              >
                Отменено
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="hm-stage" aria-label="Предпросмотр iPhone">
        <div
          className="hm-phone mz-phone"
          data-mood={effectiveMood}
          data-view={view}
          data-keyboard={keyboardOpen ? "true" : "false"}
        >
          <LivingLightSky />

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
                <header className="hm-home-header">
                  <button
                    type="button"
                    className="hm-bare-icon-btn"
                    aria-label="Диалоги с Кэи"
                    onClick={() => {
                      closeKeyboard();
                      setDrawerOpen(true);
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M4 9h16M4 15.5h10" />
                    </svg>
                  </button>
                </header>

                <div
                  className="hm-center"
                  data-keyboard={keyboardOpen ? "true" : "false"}
                  onClick={() => {
                    if (keyboardOpen) closeKeyboard();
                  }}
                >
                  <KeiButterfly mood={effectiveMood} size={butterflySize} onTap={handleKeiTap} />
                  <div className="hm-greeting">
                    <h2>{copy.title}</h2>
                    <p>{copy.subtitle}</p>
                  </div>
                </div>

                <div className="hm-bottom" data-keyboard={keyboardOpen ? "true" : "false"}>
                  <ActionEventCard
                    title={undone ? "Вернула 25\u00a0000\u00a0₽ на счёт" : "Аренда 25\u00a0000\u00a0₽ под 13%"}
                    meta={undone ? "Перевод отменён" : "До 1 ноября · +134\u00a0₽"}
                    buttonLabel={undone ? "Вернуть" : "Отменить"}
                    undone={undone}
                    collapsed={keyboardOpen}
                    onAction={toggleUndoHome}
                  />

                  <ComposerBar
                    inputRef={inputRef}
                    value={draft}
                    onChange={(next) => {
                      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
                      setManualMood("calm");
                      setDraft(next);
                    }}
                    onFocus={() => {
                      setInputFocused(true);
                      setKeyboardOpen(true);
                      if (manualMood === "listening") setManualMood("calm");
                    }}
                    onBlur={() => setInputFocused(false)}
                    onSend={handleSendHome}
                    onMicToggle={toggleMic}
                    isListening={effectiveMood === "listening"}
                    isFocused={inputFocused || keyboardOpen}
                    placeholderText={
                      effectiveMood === "listening" ? "Говори…" : ROTATING_PROMPTS[promptIndex]
                    }
                    placeholderVisible={promptVisible}
                    ariaLabel="Спроси Кэи"
                  />
                </div>
              </div>

              <LiquidGlassTabBar
                activeTab={activeTab}
                onSelect={setActiveTab}
                hidden={keyboardOpen}
              />
            </>
          ) : (
            <div className="hm-body">
              <header className="hm-chat-header">
                <button
                  type="button"
                  className="hm-top-circle"
                  aria-label="Назад на главную"
                  onClick={() => {
                    closeKeyboard();
                    setView("home");
                    setManualMood("calm");
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                </button>

                <div className="hm-chat-title-pill">
                  <strong>Кэи</strong>
                  <small>{chatThinking ? "думает…" : effectiveMood === "undone" ? "вернула" : "на связи"}</small>
                </div>

                <div className="hm-chat-avatar" aria-label="Аватар Кэи">
                  <KeiButterfly mood={effectiveMood} size={42} onTap={handleKeiTap} />
                </div>
              </header>

              <div
                ref={chatScrollRef}
                className="hm-chat-scroll"
                onClick={() => {
                  if (keyboardOpen) closeKeyboard();
                }}
              >
                <div className="hm-chat-date">{activeThread.group}</div>

                <div className="hm-msg-user">{activeThread.query}</div>

                {chatThinking && extraMessages.length === 0 ? (
                  <div className="hm-msg-thinking">
                    <KeiButterfly mood="thinking" size={30} />
                    <span>Проверяю свободные деньги и цели…</span>
                  </div>
                ) : isPurchaseThread ? (
                  <div className="hm-msg-kei">
                    <h2 className="hm-msg-kei__headline">
                      {confirmed
                        ? "Готово, записала"
                        : chatPostponed
                          ? "Отложила на потом"
                          : selectedOpt.verdictTitle}
                    </h2>
                    <p className="hm-msg-kei__text">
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
                          closeKeyboard();
                          setView("home");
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
                  <div className="hm-msg-kei">
                    <h2 className="hm-msg-kei__headline">{activeThread.headline}</h2>
                    <p className="hm-msg-kei__text hm-msg-kei__text--ink">{activeThread.body}</p>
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
                    <KeiButterfly mood="thinking" size={28} />
                    <span>Думаю…</span>
                  </div>
                )}
              </div>

              <div className="hm-bottom hm-bottom--tight" data-keyboard={keyboardOpen ? "true" : "false"}>
                <ComposerBar
                  inputRef={inputRef}
                  value={draft}
                  onChange={setDraft}
                  onFocus={() => {
                    setInputFocused(true);
                    setKeyboardOpen(true);
                    if (manualMood === "listening") setManualMood("calm");
                  }}
                  onBlur={() => setInputFocused(false)}
                  onSend={handleSendChat}
                  onMicToggle={toggleMic}
                  isListening={effectiveMood === "listening"}
                  isFocused={inputFocused || keyboardOpen}
                  placeholderText={
                    effectiveMood === "listening" ? "Говори…" : "Уточнить или спросить ещё…"
                  }
                  ariaLabel="Написать Кэи"
                />
              </div>
            </div>
          )}

          <IOSKeyboard
            open={keyboardOpen}
            hasText={hasDraft}
            onKey={handleKbdKey}
            onBackspace={handleKbdBackspace}
            onSpace={() => handleKbdKey(" ")}
            onSubmit={view === "home" ? handleSendHome : handleSendChat}
            onDismiss={closeKeyboard}
          />

          <ChatHistoryDrawer
            open={drawerOpen}
            threads={threads}
            activeThreadId={activeThreadId}
            onClose={() => setDrawerOpen(false)}
            onSelectThread={handleSelectThread}
          />

          <div className="hm-home-bar" data-kbd={keyboardOpen ? "true" : "false"} aria-hidden="true">
            <span />
          </div>
        </div>
      </section>

      <aside className="hm-passport" aria-label="Паспорт дизайн-системы">
        <div className="hm-passport__block">
          <span className="hm-passport__title">Палитра (токены)</span>
          <div className="hm-swatches">
            {KIT_TOKENS.map((t) => (
              <span key={t.hex} className="hm-swatch">
                <i style={{ background: t.hex }} aria-hidden="true" />
                <strong>{t.label}</strong>
                <small>{t.hex}</small>
              </span>
            ))}
          </div>
        </div>

        <div className="hm-passport__block">
          <span className="hm-passport__title">Компоненты экрана</span>
          <div className="hm-chips">
            {KIT_COMPONENTS.map((name) => (
              <span key={name} className="hm-chip">{name}</span>
            ))}
          </div>
        </div>

        <div className="hm-passport__block">
          <span className="hm-passport__title">Правило обводок и ролей</span>
          <p className="hm-passport__meta">
            Залитые кнопки и сообщения — без обводки · Белые элементы — тонкая линия · Лайм = действие · Голубой = среда и твои сообщения
          </p>
        </div>
      </aside>
    </main>
  );
}
