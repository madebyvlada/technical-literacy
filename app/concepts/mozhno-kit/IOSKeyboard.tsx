"use client";

const ROW_1 = ["й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х"];
const ROW_2 = ["ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э"];
const ROW_3 = ["я", "ч", "с", "м", "и", "т", "ь", "б", "ю"];

export function IOSKeyboard({
  open,
  hasText,
  onKey,
  onBackspace,
  onSpace,
  onSubmit,
  onDismiss,
}: {
  open: boolean;
  hasText: boolean;
  onKey: (ch: string) => void;
  onBackspace: () => void;
  onSpace: () => void;
  onSubmit: () => void;
  onDismiss: () => void;
}) {
  return (
    <div
      className="mz-kbd-wrap"
      data-open={open ? "true" : "false"}
      aria-hidden={!open}
    >
      <div className="mz-kbd">
        <div className="mz-kbd__top">
          <div className="mz-kbd__suggest">
            <button type="button" tabIndex={open ? 0 : -1} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(" за 5 000 ₽?")}>
              за 5 000 ₽?
            </button>
            <button type="button" tabIndex={open ? 0 : -1} onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(" кроссовки")}>
              кроссовки
            </button>
          </div>
          <button
            type="button"
            className="mz-kbd__dismiss"
            aria-label="Скрыть клавиатуру"
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onDismiss}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>

        <div className="mz-kbd__row">
          {ROW_1.map((ch) => (
            <button
              key={ch}
              type="button"
              className="mz-key"
              tabIndex={open ? 0 : -1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onKey(ch)}
            >
              {ch}
            </button>
          ))}
        </div>

        <div className="mz-kbd__row mz-kbd__row--mid">
          {ROW_2.map((ch) => (
            <button
              key={ch}
              type="button"
              className="mz-key"
              tabIndex={open ? 0 : -1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onKey(ch)}
            >
              {ch}
            </button>
          ))}
        </div>

        <div className="mz-kbd__row mz-kbd__row--bot">
          <button
            type="button"
            className="mz-key mz-key--alt mz-key--shift"
            aria-label="Регистр"
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4l7 8h-4v7H9v-7H5l7-8z" />
            </svg>
          </button>
          {ROW_3.map((ch) => (
            <button
              key={ch}
              type="button"
              className="mz-key"
              tabIndex={open ? 0 : -1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onKey(ch)}
            >
              {ch}
            </button>
          ))}
          <button
            type="button"
            className="mz-key mz-key--alt mz-key--back"
            aria-label="Удалить символ"
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onBackspace}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z" />
              <path d="M16 9.5l-5 5M11 9.5l5 5" />
            </svg>
          </button>
        </div>

        <div className="mz-kbd__row mz-kbd__row--foot">
          <button
            type="button"
            className="mz-key mz-key--alt mz-key--num"
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
          >
            123
          </button>
          <button
            type="button"
            className="mz-key mz-key--space"
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSpace}
          >
            пробел
          </button>
          <button
            type="button"
            className="mz-key mz-key--return"
            data-active={hasText ? "true" : "false"}
            tabIndex={open ? 0 : -1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSubmit}
          >
            Отпр.
          </button>
        </div>
      </div>
    </div>
  );
}
