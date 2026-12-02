"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { ConfirmDelete } from "@/components/confirm-delete";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import { useI18n } from "@/lib/i18n/provider";
import { fieldErrors } from "@/lib/validation/applicant";
import { NOTES_MAX, interviewSchema } from "@/lib/validation/interview";

// Create form for an interview; with `initial` it edits that interview (and can delete it)
export function InterviewForm({
  applicantId,
  defaultDate,
  initial,
}: {
  applicantId: number;
  defaultDate: string;
  initial?: { id: number; interviewDate: string; interviewer: string; notes: string };
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const form = new FormData(event.currentTarget);
    const values = {
      interviewDate: String(form.get("interviewDate") ?? ""),
      interviewer: String(form.get("interviewer") ?? ""),
      notes,
    };
    const parsed = interviewSchema.safeParse(values);
    if (!parsed.success) {
      const found = fieldErrors(parsed.error);
      // The browser gives "" for a date like 31/2/2026; badInput tells it apart from an empty box
      const dateInput = event.currentTarget.elements.namedItem("interviewDate");
      if (dateInput instanceof HTMLInputElement && dateInput.validity.badInput) {
        found.interviewDate = "Enter a real date.";
      }
      setErrors(found);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch(
        initial ? `/api/interviews/${initial.id}` : `/api/applicants/${applicantId}/interviews`,
        {
          method: initial ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
      );
      if (response.status === 400) {
        const body = await response.json();
        setErrors(body.errors ?? {});
        setPending(false);
        return;
      }
      if (!response.ok) {
        setFormError(t("common.saveFailed"));
        setPending(false);
        return;
      }
      const interview = await response.json();
      router.push(
        initial ? `/applicants/${applicantId}` : `/interviews/${interview.id}/evaluation`,
      );
      router.refresh();
    } catch {
      setFormError(t("common.saveFailed"));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field
        label={t("interview.date")}
        htmlFor="interviewDate"
        required
        error={errors.interviewDate}
      >
        <input
          id="interviewDate"
          name="interviewDate"
          type="date"
          defaultValue={initial?.interviewDate ?? defaultDate}
          className={inputClass}
          aria-invalid={!!errors.interviewDate}
          aria-describedby={errors.interviewDate ? "interviewDate-error" : undefined}
        />
      </Field>
      <Field
        label={t("interview.interviewer")}
        htmlFor="interviewer"
        required
        error={errors.interviewer}
      >
        <input
          id="interviewer"
          name="interviewer"
          defaultValue={initial?.interviewer}
          className={inputClass}
          aria-invalid={!!errors.interviewer}
          aria-describedby={errors.interviewer ? "interviewer-error" : undefined}
        />
      </Field>
      <Field
        label={t("interview.notes")}
        htmlFor="notes"
        required
        error={errors.notes}
        hint={`${notes.length} / ${NOTES_MAX}`}
      >
        <textarea
          id="notes"
          name="notes"
          rows={10}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClass}
          aria-invalid={!!errors.notes}
          aria-describedby={errors.notes ? "notes-error" : undefined}
        />
      </Field>
      {formError && <ErrorText>{formError}</ErrorText>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" disabled={pending}>
          {t("common.save")}
        </Button>
        <LinkButton href={`/applicants/${applicantId}`}>{t("common.cancel")}</LinkButton>
        {initial && (
          <ConfirmDelete
            message={t("common.deleteThis")}
            onConfirm={async () => {
              const response = await fetch(`/api/interviews/${initial.id}`, { method: "DELETE" });
              if (!response.ok) throw new Error(`delete failed: ${response.status}`);
              router.push(`/applicants/${applicantId}`);
              router.refresh();
            }}
          />
        )}
      </div>
    </form>
  );
}
