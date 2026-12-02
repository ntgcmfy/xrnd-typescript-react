import { z } from "zod";

const criterionSchema = z.object({
  score: z.number().int().nullable(),
  comment: z.string(),
  evidence: z.array(z.string()),
});

// Shape asked from OpenAI (Structured Outputs, strict). Limits are checked afterwards by verifyDraft.
// "checks" comes first on purpose: the model scans the notes for impressions before it scores.
export const aiDraftSchema = z.object({
  checks: z.array(
    z.object({
      kind: z.enum(["personality", "score_contradiction"]),
      sentence: z.string(),
      reason: z.string(),
    }),
  ),
  criteria: z.object({
    communication: criterionSchema,
    skills: criterionSchema,
    problemSolving: criterionSchema,
    motivation: criterionSchema,
  }),
  strengths: z.array(z.string()).describe("At most 5 short items"),
  concerns: z.array(z.string()).describe("At most 5 short items"),
  recommendation: z.string(),
  summary: z.string().describe("One line, at most 120 characters"),
});

export type AiDraftOutput = z.infer<typeof aiDraftSchema>;

// The AI answered, but the answer breaks a rule of docs/design.md (the route turns this into 502)
export class AiOutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiOutputError";
  }
}
