"use client";

import type { ChatThread } from "./types";

type ChatHistoryDrawerProps = {
  open: boolean;
  threads: ChatThread[];
  activeThreadId: string | null;
  onClose: () => void;
  onSelectThread: (thread: ChatThread) => void;
};

const GROUP_ORDER: ChatThread["group"][] = ["Сегодня", "Вчера", "На прошлой неделе"];

export function ChatHistoryDrawer({
  open,
  threads,
  activeThreadId,
  onClose,
  onSelectThread,
}: ChatHistoryDrawerProps) {
  return (
    <div
      className="mz-drawer-backdrop"
      data-open={open ? "true" : "false"}
      aria-hidden={!open}
      onClick={onClose}
    >
      <aside
        className="mz-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Диалоги с Кэи"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mz-drawer__head">
          <h2 className="mz-drawer__title">Диалоги</h2>
          <button
            type="button"
            className="mz-drawer__close"
            aria-label="Закрыть диалоги"
            onClick={onClose}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="mz-drawer__groups">
          {GROUP_ORDER.map((group) => {
            const items = threads.filter((t) => t.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="mz-drawer__group">
                <span className="mz-drawer__group-label">{group}</span>
                <div className="mz-drawer__list">
                  {items.map((thread) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        className="mz-drawer__item"
                        data-active={isActive ? "true" : "false"}
                        onClick={() => onSelectThread(thread)}
                      >
                        <span className="mz-drawer__item-title">{thread.title}</span>
                        <span className="mz-drawer__item-preview">{thread.preview}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
