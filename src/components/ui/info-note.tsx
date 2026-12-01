import type { ReactNode } from "react";
import { InfoIcon } from "@/components/ui/icons";

// A calm blue-grey info box with an icon (not a warning)
export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-control border border-info/15 bg-info-soft px-3 py-2.5 text-sm text-info">
      <InfoIcon className="mt-0.5 size-5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
