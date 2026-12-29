"use client";

export function ActionEventCard({
  title,
  meta,
  buttonLabel,
  undone = false,
  collapsed = false,
  ariaLabel = "Последнее действие Кэи",
  onAction,
}: {
  title: string;
  meta: string;
  buttonLabel: string;
  undone?: boolean;
  collapsed?: boolean;
  ariaLabel?: string;
  onAction: () => void;
}) {
  return (
    <div className="mz-event-collapse" data-collapsed={collapsed ? "true" : "false"} aria-hidden={collapsed || undefined}>
      <article className="mz-event" data-undone={undone ? "true" : "false"} aria-label={ariaLabel}>
        <div className="mz-event__copy">
          <p className="mz-event__title">{title}</p>
          <p className="mz-event__meta">{meta}</p>
        </div>
        <button
          type="button"
          className="mz-event__btn"
          data-undone={undone ? "true" : "false"}
          tabIndex={collapsed ? -1 : 0}
          onClick={onAction}
        >
          {buttonLabel}
        </button>
      </article>
    </div>
  );
}
