"use client";

import { useRouter } from "next/navigation";
import { ConfirmDelete } from "@/components/confirm-delete";

export function DeleteApplicantButton({ applicantId }: { applicantId: number }) {
  const router = useRouter();
  return (
    <ConfirmDelete
      label="Delete Applicant"
      popup
      message="Delete this?"
      onConfirm={async () => {
        const response = await fetch(`/api/applicants/${applicantId}`, { method: "DELETE" });
        if (!response.ok) throw new Error(`delete failed: ${response.status}`);
        router.push("/");
        router.refresh();
      }}
    />
  );
}
