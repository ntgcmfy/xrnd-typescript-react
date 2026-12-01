import Link from "next/link";
import type { ComponentProps } from "react";

// Button looks. primary: save / create, ai: anything that calls the AI, danger: delete only
type Variant = "primary" | "secondary" | "ai" | "danger" | "ghost";

// At least 44px high (min-h-11); one radius for every button
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-white shadow-sm hover:bg-primary-hover focus-visible:outline-primary",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:outline-primary",
  ai: "bg-ai text-white shadow-sm hover:bg-ai-hover focus-visible:outline-ai",
  danger:
    "border border-danger/40 bg-white text-danger hover:bg-danger-soft focus-visible:outline-danger",
  ghost: "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900 focus-visible:outline-primary",
};

export function buttonClass(variant: Variant = "secondary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

// type defaults to "button" (does not submit a form). A submit button needs type="submit"
export function Button({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

// A link that looks like a button (moves to another screen)
export function LinkButton({
  variant = "secondary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
