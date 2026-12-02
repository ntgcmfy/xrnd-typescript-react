import Link from "next/link";
import type { ComponentProps } from "react";

export const cardSurface = "rounded-card border border-slate-200/80 bg-white shadow-card";

// White card: one group of content on a screen
export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`${cardSurface} p-5 sm:p-6 lg:p-8 ${className}`.trim()} {...props} />;
}

// A whole card that is a link (applicant card, interview card): slightly stronger shadow on hover.
// bare: the link only fills a card the parent already draws, so other buttons can sit beside it
// (a link must not contain another link).
export function CardLink({
  className = "",
  bare = false,
  ...props
}: ComponentProps<typeof Link> & { bare?: boolean }) {
  const focus =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
  const look = bare
    ? `block ${focus}`
    : `${cardSurface} block p-4 transition-shadow hover:shadow-card-hover ${focus} sm:px-5 lg:p-5`;
  return <Link className={`${look} ${className}`.trim()} {...props} />;
}
