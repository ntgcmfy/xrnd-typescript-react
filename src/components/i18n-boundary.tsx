"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n/config";
import { I18nProvider } from "@/lib/i18n/provider";

// Gives client components the language read from the cookie; a change re-renders the server parts
export function I18nBoundary({ lang, children }: { lang: Lang; children: ReactNode }) {
  const router = useRouter();
  return (
    <I18nProvider lang={lang} onChange={() => router.refresh()}>
      {children}
    </I18nProvider>
  );
}
