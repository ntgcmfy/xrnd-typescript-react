import type { ReactNode } from "react";

// An error for the whole screen (could not save, AI failed, and so on). Red text on a soft red box
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-control border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
    >
      {children}
    </p>
  );
}
