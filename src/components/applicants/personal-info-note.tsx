import { InfoNote } from "@/components/ui/info-note";

// Reminder shown above the applicant list and the applicant / interview forms
export function PersonalInfoNote() {
  return (
    <div className="mb-5">
      <InfoNote>Do not enter real personal information.</InfoNote>
    </div>
  );
}
