"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import {
  APPLICANT_STATUSES,
  STATUS_LABELS,
  applicantSchema,
  fieldErrors,
} from "@/lib/validation/applicant";

// Create form for an applicant (edit mode comes in Task 4)
export function ApplicantForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get("name") ?? ""),
      position: String(form.get("position") ?? ""),
      status: String(form.get("status") ?? "inProgress"),
    };
    const parsed = applicantSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/applicants", {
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
      const applicant = await response.json();
      router.push(`/applicants/${applicant.id}`);
      router.refresh();
    } catch {
      setFormError("Could not save. Please try again.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Name" htmlFor="name" required error={errors.name}>
        <input
          id="name"
          name="name"
          className={inputClass}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
      </Field>
      <Field label="Position" htmlFor="position" required error={errors.position}>
        <input
          id="position"
          name="position"
          className={inputClass}
          aria-invalid={!!errors.position}
          aria-describedby={errors.position ? "position-error" : undefined}
        />
      </Field>
      <Field label="Status" htmlFor="status" error={errors.status}>
        <select id="status" name="status" defaultValue="inProgress" className={inputClass}>
          {APPLICANT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </Field>
      {formError && <ErrorText>{formError}</ErrorText>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary" disabled={pending}>
          Save
        </Button>
        <LinkButton href="/">Cancel</LinkButton>
      </div>
    </form>
  );
}
