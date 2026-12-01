import Link from "next/link";
import type { ComponentProps } from "react";

const surface = "rounded-card border border-slate-200/80 bg-white shadow-card";

// White card: one group of content on a screen
export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`${surface} p-5 sm:p-6 lg:p-8 ${className}`.trim()} {...props} />;
}

// A whole card that is a link (applicant card, interview card): slightly stronger shadow on hover
export function CardLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`${surface} block p-4 transition-shadow hover:shadow-card-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:px-5 lg:p-5 ${className}`.trim()}
      {...props}
    />
  );
}
