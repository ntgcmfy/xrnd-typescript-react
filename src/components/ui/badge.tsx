import type { ReactNode } from "react";

// One small tinted badge for every status-like label. The text always names the state.
export type BadgeTone = "teal" | "ai" | "green" | "amber" | "rose" | "slate";

export const tones: Record<BadgeTone, string> = {
  teal: "bg-primary-soft text-primary ring-primary/20",
  ai: "bg-ai-soft text-ai ring-ai/25",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-900 ring-amber-600/25",
  rose: "bg-rose-50 text-rose-800 ring-rose-500/20",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

export function Badge({ tone = "slate", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
