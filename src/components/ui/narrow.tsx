import type { ReactNode } from "react";

// Keeps forms narrow and centred on wide screens (the page container is wider from lg)
export function Narrow({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-2xl">{children}</div>;
}
