import { z } from "zod";

export const APPLICANT_STATUSES = ["inProgress", "offer", "rejected", "withdrawn"] as const;
export type ApplicantStatus = (typeof APPLICANT_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicantStatus, string> = {
  inProgress: "In progress",
  offer: "Offer",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

const text50 = (label: string) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(50, `${label} must be 50 characters or less.`);

export const applicantSchema = z.object({
  name: text50("Name"),
  position: text50("Position"),
  status: z.enum(APPLICANT_STATUSES, { error: "Choose a status." }).default("inProgress"),
});

export const applicantStatusSchema = z.object({
  status: z.enum(APPLICANT_STATUSES, { error: "Choose a status." }),
});

export type ApplicantInput = z.infer<typeof applicantSchema>;

// Turn a zod error into { field: first message }
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}
