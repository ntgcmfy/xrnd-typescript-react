import type { ReactNode } from "react";
import { EmptyIcon } from "@/components/ui/icons";

// Nothing here yet: a line icon, the message, and (optionally) the main action
export function EmptyState({
  message,
  icon,
  children,
}: {
  message: string;
  icon?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-slate-300 bg-white/60 px-5 py-8 text-center">
      <span className="text-slate-400">{icon ?? <EmptyIcon />}</span>
      <p className="text-base text-slate-700">{message}</p>
      {children}
    </div>
  );
}
