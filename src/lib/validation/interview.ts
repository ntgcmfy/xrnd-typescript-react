import { z } from "zod";

export const NOTES_MAX = 10000;

export const interviewSchema = z.object({
  interviewDate: z
    .string({ error: "Date is required." })
    .trim()
    .min(1, "Date is required.")
    .pipe(z.iso.date("Enter a real date.")),
  interviewer: z
    .string({ error: "Interviewer is required." })
    .trim()
    .min(1, "Interviewer is required.")
    .max(50, "Interviewer must be 50 characters or less."),
  notes: z
    .string({ error: "Notes are required." })
    .trim()
    .min(1, "Notes are required.")
    .max(NOTES_MAX, `Notes must be ${NOTES_MAX} characters or less.`),
});

export type InterviewInput = z.infer<typeof interviewSchema>;
