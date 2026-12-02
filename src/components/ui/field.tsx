"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n/provider";

// Input look: at least 44px high, 16px text. Use as <input className={inputClass} />
export const inputClass =
  "min-h-11 w-full rounded-control border border-slate-300 bg-white px-3 py-2 text-base text-ink shadow-sm placeholder:text-slate-400 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 aria-invalid:border-danger aria-invalid:ring-danger/20";

// Label, input, hint and error stacked. htmlFor must equal the input's id.
// With an error, give the input aria-invalid and aria-describedby={`${id}-error`}.
export function Field({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  const { t, tm } = useI18n();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
        {label}
        {required && (
          <span aria-hidden className="ml-1.5 text-xs font-medium text-danger">
            {t("common.required")}
          </span>
        )}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="text-sm text-danger">
          {tm(error)}
        </p>
      )}
    </div>
  );
}
