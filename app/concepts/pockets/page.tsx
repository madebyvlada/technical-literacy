"use client";

import { useState, type ReactNode } from "react";
import { LivingLightSky, LiquidGlassTabBar } from "../mozhno-kit";
import "../mozhno-kit/tokens.css";
import "../mozhno-kit/components.css";
import "./pockets.css";

type VariantId = "a" | "b" | "c";

function LockIcon() {
  return (
    <svg
      className="pk-lock"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="Защищён"
    >
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8.2 11V8a3.8 3.8 0 1 1 7.6 0v3" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function PhoneFrame({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="pk-phone mz-phone" data-mood="calm" data-view="accounts">
      <LivingLightSky />

      <div className="pk-status">
        <span>9:41</span>
        <div className="pk-island" aria-hidden="true" />
        <div className="pk-status-icons" aria-hidden="true">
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

      <div className="pk-body">{children}</div>

      <LiquidGlassTabBar activeTab="accounts" onSelect={() => {}} />

      <div className="pk-home-bar" aria-hidden="true">
        <div className="pk-home-indicator" />
      </div>
    </div>
  );
}

type EnvelopeProps = {
  name: string;
  amount: string;
  tag: string;
  sub: string;
  sheetBg: string;
  backBg: string;
  tagColor: string;
  locked?: boolean;
  progress?: number;
};

/*
 * Seamless single-path white porcelain pocket flap.
 * preserveAspectRatio="none" + non-scaling-stroke keep the 1px border razor-sharp
 * across both 393px desktop frames and 440px iPhone 17 Pro Max screens.
 */
function EnvelopePocket({
  name,
  amount,
  tag,
  sub,
  sheetBg,
  backBg,
  tagColor,
  locked = false,
  progress,
}: EnvelopeProps) {
  return (
    <button type="button" className="pk-env">
      <div className="pk-env__back" style={{ background: backBg }} aria-hidden="true" />
      <div className="pk-env__sheet" style={{ background: sheetBg }} aria-hidden="true">
        <span className="pk-env__tag" style={{ color: tagColor }}>
          {tag}
        </span>
      </div>

      <div className="pk-env__flap-wrap">
        <svg
          className="pk-env__flap-svg"
          viewBox="0 0 175 102"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0.5,14.5 Q0.5,0.5 14.5,0.5 L57,0.5 C66.5,0.5 70.5,13 87.5,13 C104.5,13 108.5,0.5 118,0.5 L160.5,0.5 Q174.5,0.5 174.5,14.5 L174.5,81.5 Q174.5,101.5 154.5,101.5 L20.5,101.5 Q0.5,101.5 0.5,81.5 Z"
            fill="#FFFFFF"
            stroke="rgba(18, 20, 19, 0.085)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className="pk-env__content">
          <div className="pk-env__top">
            <span className="pk-env__name">{name}</span>
            {locked ? <LockIcon /> : null}
          </div>

          <div className="pk-env__bottom">
            <span className="pk-env__val">{amount}</span>
            <div className="pk-env__foot">
              {typeof progress === "number" ? (
                <>
                  <div className="pk-progress pk-progress--thin" aria-label={`Прогресс ${progress}%`}>
                    <div className="pk-progress__fill" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="pk-env__of">{sub}</span>
                </>
              ) : (
                <span className="pk-env__sub">{sub}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

function VariantAContent() {
  return (
    <>
      <div className="pk-topbar">
        <h2 className="pk-title">Счета</h2>
        <button type="button" className="pk-add-circle" aria-label="Новый кармашек">
          <PlusIcon />
        </button>
      </div>

      <div className="pk-a-hero">
        <div className="pk-a-meta">
          <span>Сегодня можно</span>
          <span className="pk-a-chip">15 дней до ЗП</span>
        </div>
        <div className="pk-a-amount">~1&nbsp;200&nbsp;₽</div>
        <p className="pk-a-summary">
          Всего <strong>63&nbsp;190&nbsp;₽</strong> · Защищено <strong>35&nbsp;890&nbsp;₽</strong>
        </p>
      </div>

      <div className="pk-a-grid">
        <div className="pk-a-tile pk-a-tile--lime">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">Свободно</span>
          </div>
          <div className="pk-a-tile__bottom">
            <span className="pk-a-tile__val">18&nbsp;000&nbsp;₽</span>
            <span className="pk-a-tile__sub pk-a-tile__sub--lime">На каждый день</span>
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--sky">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">Аренда</span>
            <LockIcon />
          </div>
          <div className="pk-a-tile__bottom">
            <span className="pk-a-tile__val">25&nbsp;000&nbsp;₽</span>
            <span className="pk-a-tile__sub pk-a-tile__sub--sky">13% · до 1 ноя</span>
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--wide">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">
              Отпуск
              <LockIcon />
            </span>
            <span className="pk-a-tile__right">к 1 июня</span>
          </div>
          <div className="pk-a-goal-row">
            <div className="pk-a-goal-nums">
              <span className="pk-a-tile__val pk-a-tile__val--sm">6&nbsp;000&nbsp;₽</span>
              <span className="pk-a-goal-of">из 30&nbsp;000&nbsp;₽</span>
            </div>
            <span className="pk-a-goal-pct">20%</span>
          </div>
          <div className="pk-progress">
            <div className="pk-progress__fill" style={{ width: "20%" }} />
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--sm">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">Еда</span>
          </div>
          <div className="pk-a-tile__bottom">
            <span className="pk-a-tile__val pk-a-tile__val--sm">7&nbsp;300&nbsp;₽</span>
            <span className="pk-a-tile__sub">На 15 дней</span>
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--sm">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">На себя</span>
          </div>
          <div className="pk-a-tile__bottom">
            <span className="pk-a-tile__val pk-a-tile__val--sm">2&nbsp;000&nbsp;₽</span>
            <span className="pk-a-tile__sub">Кофе и мелочи</span>
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--md">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">
              Подарки
              <LockIcon />
            </span>
          </div>
          <div className="pk-a-tile__bottom" style={{ gap: "5px" }}>
            <span className="pk-a-tile__val pk-a-tile__val--sm">3&nbsp;600&nbsp;₽</span>
            <div className="pk-progress pk-progress--thin">
              <div className="pk-progress__fill" style={{ width: "36%" }} />
            </div>
            <span className="pk-a-tile__sub">из 10&nbsp;000&nbsp;₽ · к 20 дек</span>
          </div>
        </div>

        <div className="pk-a-tile pk-a-tile--md">
          <div className="pk-a-tile__top">
            <span className="pk-a-tile__name">
              Подписки
              <LockIcon />
            </span>
          </div>
          <div className="pk-a-tile__bottom">
            <span className="pk-a-tile__val pk-a-tile__val--sm">1&nbsp;290&nbsp;₽</span>
            <span className="pk-a-tile__sub">Списание 5-го</span>
          </div>
        </div>
      </div>

      <div className="pk-deferred">
        <div className="pk-deferred__info">
          <span className="pk-deferred__label">Отложено · 8&nbsp;900&nbsp;₽</span>
          <span className="pk-deferred__name">Наушники Sony</span>
        </div>
        <button type="button" className="pk-deferred__ask">
          Спросить
        </button>
      </div>
    </>
  );
}

function VariantBContent() {
  return (
    <>
      <div className="pk-topbar">
        <h2 className="pk-title">Счета</h2>
        <button type="button" className="pk-add-circle pk-add-circle--soft" aria-label="Новый кармашек">
          <PlusIcon />
        </button>
      </div>

      <div className="pk-b-card">
        <div className="pk-b-card__top">
          <span className="pk-b-card__label">Всего на счёте</span>
          <span className="pk-b-card__pill">~1&nbsp;200&nbsp;₽/день</span>
        </div>
        <div className="pk-b-card__sum">63&nbsp;190&nbsp;₽</div>
        <p className="pk-b-card__meta">15 дней до ЗП · Защищено 35&nbsp;890&nbsp;₽</p>
        <div className="pk-b-actions">
          <button type="button" className="pk-b-btn pk-b-btn--primary">
            Пополнить
          </button>
          <button type="button" className="pk-b-btn pk-b-btn--secondary">
            Переложить
          </button>
        </div>
      </div>

      <div className="pk-b-section-head">
        <h3 className="pk-b-section-title">Цели и защита</h3>
        <span className="pk-b-section-count">3 кармашка</span>
      </div>

      <div className="pk-b-carousel">
        <div className="pk-b-goal pk-b-goal--sky">
          <div className="pk-b-goal__top">
            <span className="pk-b-goal__tag">13%</span>
            <LockIcon />
          </div>
          <div className="pk-b-goal__mid">
            <span className="pk-b-goal__name">Аренда</span>
            <span className="pk-b-goal__val">25&nbsp;000&nbsp;₽</span>
          </div>
          <div className="pk-b-goal__foot">
            <span className="pk-b-goal__sub">До 1 ноя · +134&nbsp;₽</span>
          </div>
        </div>

        <div className="pk-b-goal">
          <div className="pk-b-goal__top">
            <span className="pk-b-goal__date">к 1 июня</span>
            <LockIcon />
          </div>
          <div className="pk-b-goal__mid">
            <span className="pk-b-goal__name">Отпуск</span>
            <span className="pk-b-goal__val">6&nbsp;000&nbsp;₽</span>
          </div>
          <div className="pk-b-goal__foot">
            <div className="pk-progress pk-progress--thin">
              <div className="pk-progress__fill" style={{ width: "20%" }} />
            </div>
            <span className="pk-b-goal__sub">из 30&nbsp;000&nbsp;₽</span>
          </div>
        </div>

        <div className="pk-b-goal">
          <div className="pk-b-goal__top">
            <span className="pk-b-goal__date">к 20 дек</span>
            <LockIcon />
          </div>
          <div className="pk-b-goal__mid">
            <span className="pk-b-goal__name">Подарки</span>
            <span className="pk-b-goal__val">3&nbsp;600&nbsp;₽</span>
          </div>
          <div className="pk-b-goal__foot">
            <div className="pk-progress pk-progress--thin">
              <div className="pk-progress__fill" style={{ width: "36%" }} />
            </div>
            <span className="pk-b-goal__sub">из 10&nbsp;000&nbsp;₽</span>
          </div>
        </div>
      </div>

      <div className="pk-b-section-head">
        <h3 className="pk-b-section-title">На каждый день</h3>
      </div>

      <div className="pk-b-ledger">
        <div className="pk-b-row">
          <div className="pk-b-row__left">
            <span className="pk-b-row__name">Свободно</span>
            <span className="pk-b-row__meta">До зарплаты 15 дн.</span>
          </div>
          <span className="pk-b-row__sum">18&nbsp;000&nbsp;₽</span>
        </div>

        <div className="pk-b-row">
          <div className="pk-b-row__left">
            <span className="pk-b-row__name">Еда</span>
            <span className="pk-b-row__meta">Продукты и кафе</span>
          </div>
          <span className="pk-b-row__sum">7&nbsp;300&nbsp;₽</span>
        </div>

        <div className="pk-b-row">
          <div className="pk-b-row__left">
            <span className="pk-b-row__name">На себя</span>
            <span className="pk-b-row__meta">Личные мелочи</span>
          </div>
          <span className="pk-b-row__sum">2&nbsp;000&nbsp;₽</span>
        </div>

        <div className="pk-b-row">
          <div className="pk-b-row__left">
            <span className="pk-b-row__name">
              Подписки
              <LockIcon />
            </span>
            <span className="pk-b-row__meta">Списание 5-го</span>
          </div>
          <span className="pk-b-row__sum">1&nbsp;290&nbsp;₽</span>
        </div>
      </div>

      <div className="pk-b-deferred">
        <span className="pk-b-deferred__left">
          Отложено · <strong>Наушники Sony</strong>
        </span>
        <span className="pk-b-deferred__right">8&nbsp;900&nbsp;₽ ›</span>
      </div>
    </>
  );
}

function VariantCContent() {
  return (
    <>
      <div className="pk-topbar">
        <h2 className="pk-title">Кармашки</h2>
        <button type="button" className="pk-add-pill">
          <PlusIcon />
          <span>Новый</span>
        </button>
      </div>

      <div className="pk-c-metrics">
        <div className="pk-c-hero">
          <span className="pk-c-hero__num">~1&nbsp;200&nbsp;₽</span>
          <span className="pk-c-hero__sub">сегодня · 15 дн. до ЗП</span>
        </div>
        <div className="pk-c-total">
          <span className="pk-c-total__num">63&nbsp;190&nbsp;₽</span>
          <span className="pk-c-total__sub">в 7 кармашках</span>
        </div>
      </div>

      <div className="pk-c-grid">
        <EnvelopePocket
          name="Свободно"
          amount="18 000 ₽"
          tag="Можно тратить"
          sub="До зарплаты"
          sheetBg="#d4f476"
          backBg="#c3e75f"
          tagColor="#283a02"
        />

        <EnvelopePocket
          name="Аренда"
          amount="25 000 ₽"
          tag="13% · защита"
          sub="до 1 ноя · +134 ₽"
          sheetBg="#b8e2ff"
          backBg="#9ed4fa"
          tagColor="#134263"
          locked
        />

        <EnvelopePocket
          name="Отпуск"
          amount="6 000 ₽"
          tag="Цель · 20%"
          sub="из 30 тыс."
          sheetBg="#dff896"
          backBg="#cde87c"
          tagColor="#2f4306"
          locked
          progress={20}
        />

        <EnvelopePocket
          name="Еда"
          amount="7 300 ₽"
          tag="На 15 дней"
          sub="Продукты и кафе"
          sheetBg="#e2f2ff"
          backBg="#cfe6fa"
          tagColor="#215375"
        />

        <EnvelopePocket
          name="На себя"
          amount="2 000 ₽"
          tag="Личное"
          sub="Кофе и мелочи"
          sheetBg="#eef9cd"
          backBg="#dcebb0"
          tagColor="#3a4f0a"
        />

        <EnvelopePocket
          name="Подарки"
          amount="3 600 ₽"
          tag="Цель · 36%"
          sub="из 10 тыс."
          sheetBg="#cfeaff"
          backBg="#b9defa"
          tagColor="#1a4b6d"
          locked
          progress={36}
        />
      </div>

      <div className="pk-c-util">
        <div className="pk-c-mini">
          <div className="pk-c-mini__top">
            <span>Подписки</span>
            <LockIcon />
          </div>
          <span className="pk-c-mini__val">1&nbsp;290&nbsp;₽</span>
          <span className="pk-c-mini__sub">Списание 5-го</span>
        </div>

        <div className="pk-c-mini pk-c-mini--soft">
          <div className="pk-c-mini__top">
            <span>Отложено · 1</span>
          </div>
          <span className="pk-c-mini__val">8&nbsp;900&nbsp;₽</span>
          <span className="pk-c-mini__sub">Наушники Sony</span>
        </div>
      </div>
    </>
  );
}

export default function PocketsConceptsPage() {
  const [activeVariant, setActiveVariant] = useState<VariantId>("a");

  return (
    <main className="pk-root mz-system">
      {/* Desktop: 3-up studio comparison board */}
      <div className="pk-desktop">
        <header className="pk-studio-header">
          <p className="pk-studio-kicker">Курсовой проект «Можно» · Сравнение концептов</p>
          <h1 className="pk-studio-title">Счета и кармашки — 3 направления</h1>
          <p className="pk-studio-lead">
            Все три экрана собраны на одних данных (~1&nbsp;200&nbsp;₽ сегодня, 63&nbsp;190&nbsp;₽ всего,
            7 кармашков и отложенные наушники) и в чистой палитре «Можно»: белый фарфор, небесный и мягкий лайм.
            Без радужных точек, стекла и тяжёлых чёрных кнопок.
          </p>
        </header>

        <section id="pk-board" className="pk-board" aria-label="Сравнение трёх вариантов экрана Счета">
          <div className="pk-col">
            <div className="pk-col-head">
              <div className="pk-col-tag">
                <span className="pk-col-badge">А</span>
                <span>Бенто-плитки</span>
              </div>
              <p className="pk-col-note">
                Открытая шапка без верхней коробки. Главные кармашки выделены цветом, цели — широкими плитками с прогрессом.
              </p>
            </div>
            <PhoneFrame id="pk-phone-a">
              <VariantAContent />
            </PhoneFrame>
          </div>

          <div className="pk-col">
            <div className="pk-col-head">
              <div className="pk-col-tag">
                <span className="pk-col-badge pk-col-badge--sky">Б</span>
                <span>Карта счёта + карусель</span>
              </div>
              <p className="pk-col-note">
                Знакомый банковский ритм: светлая карта с действиями наверху, лента защищённых целей и спокойный список.
              </p>
            </div>
            <PhoneFrame id="pk-phone-b">
              <VariantBContent />
            </PhoneFrame>
          </div>

          <div className="pk-col">
            <div className="pk-col-head">
              <div className="pk-col-tag">
                <span className="pk-col-badge">В</span>
                <span>Кармашки-конверты</span>
              </div>
              <p className="pk-col-note">
                Буквальная метафора «Можно» по твоему пину №55: белые конверты с цветной вкладкой внутри, сразу понятно что защищено.
              </p>
            </div>
            <PhoneFrame id="pk-phone-c">
              <VariantCContent />
            </PhoneFrame>
          </div>
        </section>
      </div>

      {/* Mobile (native full-screen, sized cleanly for iPhone 17 Pro Max 440 x 956) */}
      <div className="pk-mobile mz-phone" data-mood="calm" data-view="accounts">
        <LivingLightSky />

        <div className="pk-m-switch-wrap">
          <div className="pk-m-switch" role="tablist" aria-label="Выбор варианта экрана">
            <button
              id="pk-tab-a"
              type="button"
              role="tab"
              aria-selected={activeVariant === "a"}
              onClick={() => setActiveVariant("a")}
            >
              А · Бенто
            </button>
            <button
              id="pk-tab-b"
              type="button"
              role="tab"
              aria-selected={activeVariant === "b"}
              onClick={() => setActiveVariant("b")}
            >
              Б · Карта
            </button>
            <button
              id="pk-tab-c"
              type="button"
              role="tab"
              aria-selected={activeVariant === "c"}
              onClick={() => setActiveVariant("c")}
            >
              В · Конверты
            </button>
          </div>
        </div>

        <div className="pk-m-body" role="tabpanel">
          {activeVariant === "a" ? <VariantAContent /> : null}
          {activeVariant === "b" ? <VariantBContent /> : null}
          {activeVariant === "c" ? <VariantCContent /> : null}
        </div>

        <div className="pk-m-tabbar">
          <LiquidGlassTabBar activeTab="accounts" onSelect={() => {}} />
        </div>
      </div>
    </main>
  );
}
