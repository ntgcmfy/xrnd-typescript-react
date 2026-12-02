"use client";

import { Badge, type BadgeTone } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/provider";
import { APPLICANT_STATUSES, type ApplicantStatus } from "@/lib/validation/applicant";

export const TONES: Record<ApplicantStatus, BadgeTone> = {
  inProgress: "teal",
  offer: "green",
  rejected: "rose",
  withdrawn: "slate",
};

export function StatusBadge({ status }: { status: string }) {
  const { t } = useI18n();
  const known = (APPLICANT_STATUSES as readonly string[]).includes(status);
  return (
    <Badge tone={known ? TONES[status as ApplicantStatus] : "slate"}>
      {known ? t(`status.${status as ApplicantStatus}`) : status}
    </Badge>
  );
}
