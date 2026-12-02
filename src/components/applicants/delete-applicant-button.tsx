"use client";

import { useRouter } from "next/navigation";
import { ConfirmDelete } from "@/components/confirm-delete";
import { useI18n } from "@/lib/i18n/provider";

export function DeleteApplicantButton({ applicantId }: { applicantId: number }) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <ConfirmDelete
      label={t("applicant.delete")}
      popup
      message={t("common.deleteThis")}
      onConfirm={async () => {
        const response = await fetch(`/api/applicants/${applicantId}`, { method: "DELETE" });
        if (!response.ok) throw new Error(`delete failed: ${response.status}`);
        router.push("/");
        router.refresh();
      }}
    />
  );
}
