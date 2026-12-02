import type { ComponentProps } from "react";

// Small inline line icons, one style (24px grid, 1.75 stroke). Decorative: hidden from screen readers.
function Svg(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  );
}

export function InfoIcon({ className = "size-5" }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" />
    </Svg>
  );
}

// Empty list: an empty folder
export function EmptyIcon({ className = "size-10" }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </Svg>
  );
}

// Not found: a magnifier
export function SearchIcon({ className = "size-10" }: { className?: string }) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  );
}

// Show / hide a place in the text: an eye
export function EyeIcon({ className = "size-5" }: { className?: string }) {
  return (
    <Svg className={className}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  );
}

export function SpinnerIcon({ className = "size-5" }: { className?: string }) {
  return (
    <Svg className={`${className} animate-spin motion-reduce:animate-none`}>
      <path d="M12 3a9 9 0 1 0 9 9" />
    </Svg>
  );
}
