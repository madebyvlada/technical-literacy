"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";

// 24 delicate slim speech bars spanning gracefully without being tall or harsh
const WAVE_BARS: { min: number; max: number; dur: number; delay: number }[] = [
  { min: 3, max: 6, dur: 0.96, delay: 0.04 },
  { min: 3, max: 9, dur: 0.84, delay: 0.19 },
  { min: 3, max: 12, dur: 1.02, delay: 0.09 },
  { min: 3, max: 8, dur: 0.88, delay: 0.31 },
  { min: 3, max: 14, dur: 0.78, delay: 0.14 },
  { min: 3, max: 11, dur: 0.94, delay: 0.38 },
  { min: 3, max: 15, dur: 0.82, delay: 0.02 },
  { min: 3, max: 9, dur: 1.06, delay: 0.24 },
  { min: 3, max: 13, dur: 0.92, delay: 0.12 },
  { min: 3, max: 16, dur: 0.80, delay: 0.35 },
  { min: 3, max: 10, dur: 1.00, delay: 0.07 },
  { min: 3, max: 13, dur: 0.86, delay: 0.28 },
  { min: 3, max: 15, dur: 0.98, delay: 0.17 },
  { min: 3, max: 8, dur: 0.83, delay: 0.26 },
  { min: 3, max: 12, dur: 0.91, delay: 0.05 },
  { min: 3, max: 16, dur: 0.77, delay: 0.33 },
  { min: 3, max: 11, dur: 1.04, delay: 0.15 },
  { min: 3, max: 14, dur: 0.89, delay: 0.21 },
  { min: 3, max: 9, dur: 0.95, delay: 0.08 },
  { min: 3, max: 13, dur: 0.81, delay: 0.29 },
  { min: 3, max: 10, dur: 1.01, delay: 0.11 },
  { min: 3, max: 12, dur: 0.87, delay: 0.36 },
  { min: 3, max: 8, dur: 0.93, delay: 0.03 },
  { min: 3, max: 6, dur: 1.08, delay: 0.22 },
];

function formatTimer(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ComposerBar({
  value,
  onChange,
  onSend,
  onFocus,
  onBlur,
  onMicToggle,
  isListening,
  isFocused,
  placeholderText,
  placeholderVisible = true,
  ariaLabel = "Спроси Кэи",
  inputRef,
}: {
  value: string;
  onChange: (next: string) => void;
  onSend: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onMicToggle: () => void;
  isListening: boolean;
  isFocused: boolean;
  placeholderText: string;
  placeholderVisible?: boolean;
  ariaLabel?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isListening) {
      setElapsedSec(0);
      return;
    }
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isListening]);

  const hasText = value.trim().length > 0;

  return (
    <div
      className="mz-composer"
      data-focused={isFocused ? "true" : "false"}
      data-has-text={hasText ? "true" : "false"}
      data-listening={isListening ? "true" : "false"}
    >
      <div className="mz-composer__wrap">
        {isListening ? (
          <div className="mz-wave-row" role="status" aria-live="polite" aria-label="Идёт запись голоса">
            <span className="mz-wave-dot" aria-hidden="true" />
            <span className="mz-wave-time">{formatTimer(elapsedSec)}</span>
            <div className="mz-wave-bars" aria-hidden="true">
              {WAVE_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className="mz-wave-bar"
                  style={
                    {
                      "--bar-min": `${bar.min}px`,
                      "--bar-max": `${bar.max}px`,
                      "--bar-dur": `${bar.dur}s`,
                      "--bar-delay": `${bar.delay}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {value.length === 0 && (
              <span
                className="mz-composer__ph"
                data-visible={placeholderVisible ? "true" : "false"}
                aria-hidden="true"
              >
                {placeholderText}
              </span>
            )}
            <input
              ref={inputRef}
              type="text"
              className="mz-composer__input"
              aria-label={ariaLabel}
              value={value}
              onFocus={onFocus}
              onBlur={onBlur}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSend();
                if (e.key === "Escape") (e.currentTarget as HTMLInputElement).blur();
              }}
            />
          </>
        )}
      </div>

      <button
        type="button"
        className="mz-mic"
        aria-label={isListening ? "Остановить запись" : "Голосовой ввод"}
        aria-pressed={isListening}
        onClick={onMicToggle}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.95"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="9" y="3.5" width="6" height="11" rx="3" />
          <path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" />
        </svg>
      </button>

      <button
        type="button"
        className="mz-send"
        data-active={hasText ? "true" : "false"}
        aria-label="Отправить"
        onClick={onSend}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </div>
  );
}
