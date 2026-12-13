"use client";

import { useState } from "react";

export function MessageComposer({
  label = "Сообщение Кэи",
  initialValue = "",
  onSend,
}: {
  label?: string;
  initialValue?: string;
  onSend: (message: string) => void;
}) {
  const [value, setValue] = useState(initialValue);
  const message = value.trim();

  return (
    <form className="message-composer" onSubmit={(event) => {
      event.preventDefault();
      if (!message) return;
      onSend(message);
      setValue("");
    }}>
      <input aria-label={label} placeholder="Спроси Кэи…" value={value}
        onChange={(event) => setValue(event.target.value)} />
      <button type="submit" aria-label="Отправить" disabled={!message}>
        {message ? <span className="message-composer__arrow" aria-hidden="true" /> : <img src="/mozhno/microphone.svg" alt="" />}
      </button>
    </form>
  );
}

export function MessageComposerExamples() {
  const [sent, setSent] = useState("");
  return (
    <div className="ds-fields">
      <MessageComposer label="Пустое поле сообщения" onSend={setSent} />
      <MessageComposer label="Заполненное поле сообщения" initialValue="Можно мне кроссовки?" onSend={setSent} />
      {sent && <p role="status">Отправлено: {sent}</p>}
    </div>
  );
}
