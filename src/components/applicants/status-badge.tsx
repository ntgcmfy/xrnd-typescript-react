import { Badge, type BadgeTone } from "@/components/ui/badge";
import { STATUS_LABELS, type ApplicantStatus } from "@/lib/validation/applicant";

export const TONES: Record<ApplicantStatus, BadgeTone> = {
  inProgress: "teal",
  offer: "green",
  rejected: "rose",
  withdrawn: "slate",
};

export function StatusBadge({ status }: { status: string }) {
  const known = status in STATUS_LABELS;
  return (
    <Badge tone={known ? TONES[status as ApplicantStatus] : "slate"}>
      {known ? STATUS_LABELS[status as ApplicantStatus] : status}
    </Badge>
  );
}
