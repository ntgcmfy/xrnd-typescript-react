"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { LANG_COOKIE, type Lang } from "@/lib/i18n/config";
import { translate, translateMessage, type TKey } from "@/lib/i18n/dictionary";

type Vars = Record<string, string | number>;
type I18n = {
  lang: Lang;
  t: (key: TKey, vars?: Vars) => string;
  // Fixed English messages from zod / the API, shown in the current language
  tm: (message: string) => string;
  setLang: (lang: Lang) => void;
};

// Without a provider (unit tests of single components) the text is English.
const fallback: I18n = {
  lang: "en",
  t: (key, vars) => translate("en", key, vars),
  tm: (message) => message,
  setLang: () => {},
};

const I18nContext = createContext<I18n>(fallback);

export const useI18n = () => useContext(I18nContext);

const ONE_YEAR = 60 * 60 * 24 * 365;

export function I18nProvider({
  lang: initial,
  onChange,
  children,
}: {
  lang: Lang;
  // called after the choice is saved (the layout passes a router refresh)
  onChange?: () => void;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initial);

  const setLang = useCallback(
    (next: Lang) => {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
      setLangState(next);
      onChange?.();
    },
    [onChange],
  );

  const value = useMemo<I18n>(
    () => ({
      lang,
      t: (key, vars) => translate(lang, key, vars),
      tm: (message) => translateMessage(lang, message),
      setLang,
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
