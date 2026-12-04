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
