"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";

// Header button: shows "EN" on Japanese screens and "日本語" on English screens
export function LanguageToggle() {
  const { lang, t, setLang } = useI18n();
  return (
    <Button
      variant="ghost"
      title={t("lang.switchLabel")}
      onClick={() => setLang(lang === "ja" ? "en" : "ja")}
    >
      {lang === "ja" ? "EN" : "日本語"}
    </Button>
  );
}
