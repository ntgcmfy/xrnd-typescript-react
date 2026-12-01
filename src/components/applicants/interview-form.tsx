"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import { fieldErrors } from "@/lib/validation/applicant";
import { NOTES_MAX, interviewSchema } from "@/lib/validation/interview";

// Create form for an interview (edit mode comes in Task 4)
export function InterviewForm({
  applicantId,
  defaultDate,
}: {
  applicantId: number;
  defaultDate: string;
}) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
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
      const response = await fetch(`/api/applicants/${applicantId}/interviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (response.status === 400) {
        const body = await response.json();
        setErrors(body.errors ?? {});
        setPending(false);
        return;
      }
      if (!response.ok) {
        setFormError("Could not save. Please try again.");
        setPending(false);
        return;
      }
      const interview = await response.json();
      router.push(`/interviews/${interview.id}/evaluation`);
      router.refresh();
    } catch {
      setFormError("Could not save. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Interview date" htmlFor="interviewDate" required error={errors.interviewDate}>
        <input
          id="interviewDate"
          name="interviewDate"
          type="date"
          defaultValue={defaultDate}
          className={inputClass}
          aria-invalid={!!errors.interviewDate}
          aria-describedby={errors.interviewDate ? "interviewDate-error" : undefined}
        />
      </Field>
      <Field label="Interviewer" htmlFor="interviewer" required error={errors.interviewer}>
        <input
          id="interviewer"
          name="interviewer"
          className={inputClass}
          aria-invalid={!!errors.interviewer}
          aria-describedby={errors.interviewer ? "interviewer-error" : undefined}
        />
      </Field>
      <Field
        label="Notes"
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
          Save
        </Button>
        <LinkButton href={`/applicants/${applicantId}`}>Cancel</LinkButton>
      </div>
    </form>
  );
}
