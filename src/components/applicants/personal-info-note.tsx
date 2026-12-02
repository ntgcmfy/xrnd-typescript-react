"use client";

import { InfoNote } from "@/components/ui/info-note";
import { useI18n } from "@/lib/i18n/provider";

// Reminder shown above the applicant list and the applicant / interview forms
export function PersonalInfoNote() {
  const { t } = useI18n();
  return (
    <div className="mb-5">
      <InfoNote>{t("home.personalInfo")}</InfoNote>
    </div>
  );
}
