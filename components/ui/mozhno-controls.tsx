"use client";

import { useId } from "react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "on-app" | "text";

export function MozhnoButton({
  variant = "primary", size = "m", className, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "m" | "l" }) {
  return <button type="button" {...props} data-variant={variant} data-size={size} className={cn("mozhno-button", className)} />;
}

type FieldProps = { label: string; error?: string; demoFocus?: boolean } & (
  | ({ options?: undefined } & InputHTMLAttributes<HTMLInputElement>)
  | ({ options: readonly string[] } & SelectHTMLAttributes<HTMLSelectElement>)
);

export function Field({ label, error, demoFocus, ...props }: FieldProps) {
  const { id, disabled, options, ...controlProps } = props;
  const fallbackId = useId();
  const fieldId = id ?? fallbackId;
  const labelId = `${fieldId}-label`;
  const messageId = error ? `${fieldId}-error` : undefined;
  const accessible = { id: fieldId, disabled, "aria-labelledby": labelId, "aria-invalid": Boolean(error), "aria-describedby": messageId };

  return (
    <label className="mozhno-field" data-disabled={disabled || undefined} data-demo-focus={demoFocus || undefined}>
      <span id={labelId} className="type-caption">{label}</span>
      {options ? (
        <span className="mozhno-field__select">
          <select {...controlProps as SelectHTMLAttributes<HTMLSelectElement>} {...accessible}>
            {options.map((option) => <option key={option}>{option}</option>)}
          </select>
          <img src="/mozhno/field-chevron.svg" alt="" />
        </span>
      ) : <input {...controlProps as InputHTMLAttributes<HTMLInputElement>} {...accessible} />}
      {error && <span id={messageId} className="type-caption mozhno-field__error"><img src="/mozhno/field-info.svg" alt="" />{error}</span>}
    </label>
  );
}

export function EmptyNote({ title, children }: { title: string; children: ReactNode }) {
  return <div className="mozhno-empty-note"><p className="type-label-l">{title}</p><p>{children}</p></div>;
}
export function SearchField(props: InputHTMLAttributes<HTMLInputElement> & { "aria-label": string }) {
  return (
    <div className="mozhno-inline-field mozhno-inline-field--search">
      <img src="/mozhno/search.svg" alt="" />
      <input {...props} type="search" />
    </div>
  );
}
export function ItemRow({ title, description, icon, amount, kei, chevron }: {
  title: string; description: string; icon: string; amount?: string; kei?: boolean; chevron?: boolean;
}) {
  return (
    <div className="mozhno-item-row">
      <span className="mozhno-item-row__icon" data-kei={kei || undefined}><img src={icon} alt="" /></span>
      <div><p className="type-label-l">{title}</p>{description && <p className="type-caption ds-preview__note">{description}</p>}</div>
      {amount && <span className="type-label-l">{amount}</span>}
      {chevron && <img src="/mozhno/item-chevron.svg" alt="" />}
    </div>
  );
}
