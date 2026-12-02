import { z } from "zod";
import { COMMENT_MAX, CRITERIA, LIST_MAX, RECOMMENDATIONS, SUMMARY_MAX } from "@/lib/evaluation";

export const draftRequestSchema = z.object({
  language: z.enum(["ja", "en"], { error: "Language must be ja or en." }),
});

const score = z
  .number({ error: "Choose a score from 1 to 5." })
  .int("Choose a score from 1 to 5.")
  .min(1, "Choose a score from 1 to 5.")
  .max(5, "Choose a score from 1 to 5.");

const comment = z
  .string({ error: "Comment is required." })
  .trim()
  .min(1, "Comment is required.")
  .max(COMMENT_MAX, `Comment must be ${COMMENT_MAX} characters or less.`);

// One item per line, up to 5 non-empty lines. Empty is allowed.
const lines = (label: string) =>
  z
    .string({ error: `${label} must be text.` })
    .default("")
    .transform((v) => v.trim())
    .refine((v) => v.split(/\r?\n/).filter((l) => l.trim() !== "").length <= LIST_MAX, {
      message: `${label} must be ${LIST_MAX} lines or less.`,
    });

const byCriterion = <T extends z.ZodType>(item: T) =>
  z.object(
    Object.fromEntries(CRITERIA.map((c) => [c, item])) as Record<(typeof CRITERIA)[number], T>,
  );

export const evaluationSchema = z.object({
  scores: byCriterion(score),
  comments: byCriterion(comment),
  strengths: lines("Strengths"),
  concerns: lines("Concerns"),
  recommendation: z.enum(RECOMMENDATIONS, { error: "Choose a recommendation." }),
  summary: z
    .string({ error: "Summary is required." })
    .trim()
    .min(1, "Summary is required.")
    .max(SUMMARY_MAX, `Summary must be ${SUMMARY_MAX} characters or less.`),
  evidence: z
    .object(
      Object.fromEntries(CRITERIA.map((c) => [c, z.array(z.string().max(10000)).max(3)])) as Record<
        (typeof CRITERIA)[number],
        z.ZodArray<z.ZodString>
      >,
    )
    .default({ communication: [], skills: [], problemSolving: [], motivation: [] }),
  checkResults: z
    .array(
      z.object({
        kind: z.enum(["personality", "scoreContradiction"]),
        sentence: z.string().max(10000),
        reason: z.string().max(1000),
      }),
    )
    .max(50)
    .default([]),
});

export type EvaluationInput = z.infer<typeof evaluationSchema>;

// { "scores.communication": message, summary: message, ... } (first message per field)
export function evaluationFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.slice(0, 2).join(".") || "form";
    if (!(path in errors)) errors[path] = issue.message;
  }
  return errors;
}
