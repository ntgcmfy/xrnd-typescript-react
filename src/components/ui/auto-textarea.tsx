"use client";

import { useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";
import { inputClass } from "@/components/ui/field";

// Textarea that grows with its content up to max-h-48, then scrolls. Starts one line high.
export function AutoTextarea({
  value,
  className = "",
  ...props
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & { value: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      {...props}
      ref={ref}
      rows={1}
      value={value}
      className={`${inputClass} max-h-48 resize-none overflow-y-auto ${className}`}
    />
  );
}
