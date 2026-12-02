export const LANGUAGES = ["ja", "en"] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = "ja";
export const LANG_COOKIE = "lang";

export function parseLang(value: string | undefined | null): Lang {
  return value === "en" || value === "ja" ? value : DEFAULT_LANG;
}
