"use client";

export function DailyLimitPill({
  label = "Сегодня можно",
  value = "~1\u00a0200\u00a0₽",
  onClick,
}: {
  label?: string;
  value?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className="mz-top-pill"
      aria-label={`${label} ${value}`}
      onClick={onClick}
    >
      <span>
        {label} <strong>{value}</strong>
      </span>
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
}
