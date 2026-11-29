import type { ButtonHTMLAttributes, ReactNode } from "react";
import { parseRupiahInput, rupiah } from "@/lib/finance/format";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none focus:border-primary";

type ButtonTone = "primary" | "ghost" | "danger";

export function Button({
  tone = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: ButtonTone }) {
  const tones: Record<ButtonTone, string> = {
    primary: "bg-primary text-primary-fg hover:opacity-90",
    ghost: "border border-line bg-surface text-ink hover:bg-primary-soft",
    danger: "bg-danger text-primary-fg hover:opacity-90",
  };
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-base font-semibold transition disabled:cursor-wait disabled:opacity-60 ${tones[tone]} ${className}`}
    />
  );
}

export function MoneyInput({
  id,
  value,
  onChange,
  allowZero = false,
  placeholder = "0",
}: {
  id?: string;
  value: number | null;
  onChange: (value: number | null) => void;
  allowZero?: boolean;
  placeholder?: string;
}) {
  return (
    <input
      id={id}
      inputMode="numeric"
      autoComplete="off"
      placeholder={placeholder}
      className={`${inputClass} text-xl font-semibold tabular-nums`}
      value={value === null ? "" : value.toLocaleString("id-ID")}
      onChange={(event) => onChange(parseRupiahInput(event.target.value, allowZero))}
    />
  );
}

export function Dialog({
  open,
  title,
  children,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/45 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-md rounded-2xl bg-surface p-5 text-ink shadow-xl"
      >
        <h2 id="dialog-title" className="text-lg font-semibold text-balance">
          {title}
        </h2>
        <div className="mt-3 space-y-3 text-base">{children}</div>
      </div>
    </div>
  );
}

export function Metric({
  label,
  value,
  hint,
  testId,
  danger = false,
}: {
  label: string;
  value: string;
  hint?: string;
  testId?: string;
  danger?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p
        data-testid={testId}
        className={`mt-1 text-xl font-semibold tabular-nums ${danger ? "text-danger" : "text-ink"}`}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
    </section>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line bg-surface px-4 py-8 text-center text-base text-muted">
      {children}
    </p>
  );
}

export function moneyOr(value: number | null, fallback = "Rp0"): string {
  return value === null ? fallback : rupiah(value);
}
