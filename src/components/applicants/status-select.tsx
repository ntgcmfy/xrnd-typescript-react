"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TONES } from "@/components/applicants/status-badge";
import { tones } from "@/components/ui/badge";
import { ErrorText } from "@/components/ui/error-text";
import {
  APPLICANT_STATUSES,
  STATUS_LABELS,
  type ApplicantStatus,
} from "@/lib/validation/applicant";

// The status shown as a badge-looking native dropdown. Choosing a value saves it right away.
export function StatusSelect({ applicantId, status }: { applicantId: number; status: string }) {
  const router = useRouter();
  const initial = (status in STATUS_LABELS ? status : "inProgress") as ApplicantStatus;
  const [value, setValue] = useState<ApplicantStatus>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function onChange(next: ApplicantStatus) {
    const previous = value;
    setValue(next);
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/applicants/${applicantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error(String(res.status));
      router.refresh();
    } catch {
      setValue(previous);
      setError("Could not change the status. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <label htmlFor="applicant-status" className="sr-only">
        Status
      </label>
      <div className="relative">
        <select
          id="applicant-status"
          value={value}
          disabled={saving}
          onChange={(e) => onChange(e.target.value as ApplicantStatus)}
          className={`min-h-11 cursor-pointer appearance-none rounded-full py-2 pl-4 pr-10 text-sm font-semibold ring-1 ring-inset focus:outline-none focus:ring-2 disabled:cursor-wait disabled:opacity-60 ${tones[TONES[value]]}`}
        >
          {APPLICANT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </div>
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  );
}
