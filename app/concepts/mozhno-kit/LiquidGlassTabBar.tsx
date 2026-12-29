"use client";

import type { TabId } from "./types";

const TAB_ITEMS: { id: TabId; label: string }[] = [
  { id: "kei", label: "Кэи" },
  { id: "accounts", label: "Счета" },
  { id: "history", label: "История" },
  { id: "profile", label: "Профиль" },
];

/*
 * Apple SF-Symbols-grade tab glyphs optically aligned inside y = 5.5..18.5
 * so every icon shares identical vertical breathing room above its label.
 * Replaces the old downward-spiking 4-point star with a balanced minimal butterfly.
 */
function TabGlyph({ name, filled }: { name: TabId; filled: boolean }) {
  if (name === "kei") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M11.1 11.4 C9.6 7.5 6.4 5.6 4.4 6.7 C2.9 7.5 2.9 10.1 4.6 11.5 C5.6 12.3 7.6 12.6 10.7 12.5 Z" />
        <path d="M12.9 11.4 C14.4 7.5 17.6 5.6 19.6 6.7 C21.1 7.5 21.1 10.1 19.4 11.5 C18.4 12.3 16.4 12.6 13.3 12.5 Z" />
        <path d="M10.9 12.9 C8.4 13.0 6.0 13.8 5.6 15.6 C5.3 17.1 6.7 18.4 8.4 17.9 C9.8 17.5 10.8 15.8 11.0 13.5 Z" />
        <path d="M13.1 12.9 C15.6 13.0 18.0 13.8 18.4 15.6 C18.7 17.1 17.3 18.4 15.6 17.9 C14.2 17.5 13.2 15.8 13.0 13.5 Z" />
        <rect x="11.25" y="7.8" width="1.5" height="9.2" rx="0.75" />
      </svg>
    ) : (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11.1 11.4 C9.6 7.5 6.4 5.8 4.6 6.9 C3.2 7.7 3.2 10.1 4.8 11.4 C5.8 12.2 7.7 12.5 10.8 12.4" />
        <path d="M12.9 11.4 C14.4 7.5 17.6 5.8 19.4 6.9 C20.8 7.7 20.8 10.1 19.2 11.4 C18.2 12.2 16.3 12.5 13.2 12.4" />
        <path d="M10.9 12.9 C8.5 13.1 6.2 13.9 5.9 15.6 C5.6 17.0 6.9 18.2 8.5 17.7 C9.8 17.3 10.7 15.7 10.9 13.5" />
        <path d="M13.1 12.9 C15.5 13.1 17.8 13.9 18.1 15.6 C18.4 17.0 17.1 18.2 15.5 17.7 C14.2 17.3 13.3 15.7 13.1 13.5" />
        <line x1="12" y1="8.2" x2="12" y2="16.6" />
      </svg>
    );
  }
  if (name === "accounts") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2.8" y="5.5" width="18.4" height="3.8" rx="1.9" />
        <path d="M2.8 11h18.4v4.7A2.8 2.8 0 0 1 18.4 18.5H5.6a2.8 2.8 0 0 1-2.8-2.8V11zm12 3.3a1 1 0 1 0 0 2h2.2a1 1 0 1 0 0-2h-2.2z" />
      </svg>
    ) : (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5.8" width="18" height="12.4" rx="3" />
        <path d="M3 9.9h18" />
      </svg>
    );
  }
  if (name === "history") {
    return filled ? (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 4.2a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6zm.8 4.2v3.7l2.5 1.5a.85.85 0 0 1-.86 1.46l-2.96-1.78a.85.85 0 0 1-.4-.72V8.4a.85.85 0 0 1 1.72 0z" />
      </svg>
    ) : (
      <svg
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="7.4" />
        <path d="M12 8.2v3.9l2.6 1.5" />
      </svg>
    );
  }
  return filled ? (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8.4" r="3.6" />
      <path d="M5.2 18.2c.4-3.3 3.3-5.5 6.8-5.5s6.4 2.2 6.8 5.5a.9.9 0 0 1-.9 1H6.1a.9.9 0 0 1-.9-1z" />
    </svg>
  ) : (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.4" r="3.3" />
      <path d="M5.6 18.4c.6-2.9 3.1-4.8 6.4-4.8s5.8 1.9 6.4 4.8" />
    </svg>
  );
}

export function LiquidGlassTabBar({
  activeTab,
  onSelect,
  hidden = false,
}: {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  hidden?: boolean;
}) {
  const activeIndex = Math.max(
    0,
    TAB_ITEMS.findIndex((t) => t.id === activeTab)
  );

  return (
    <nav
      className="mz-nav-glass-wrap"
      data-hidden={hidden ? "true" : "false"}
      aria-label="Нижняя навигация"
      aria-hidden={hidden || undefined}
    >
      <div className="mz-nav-glass">
        <div
          className="mz-glass-lens"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
          aria-hidden="true"
        />
        {TAB_ITEMS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              className={`mz-glass-tab${active ? " mz-glass-tab--active" : ""}`}
              aria-current={active ? "page" : undefined}
              tabIndex={hidden ? -1 : 0}
              onClick={() => onSelect(tab.id)}
            >
              <TabGlyph name={tab.id} filled={active} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
