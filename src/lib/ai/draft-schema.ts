import { z } from "zod";

// Shape asked from OpenAI (Structured Outputs, strict). Limits are checked afterwards by verifyDraft.
export const aiDraftSchema = z.object({
  criteria: z.array(
    z.object({
      score: z.number().int().nullable(),
      comment: z.string(),
      evidence: z.array(z.string()),
    }),
  ),
  strengths: z.array(z.string()),
  concerns: z.array(z.string()),
  recommendation: z.string(),
  summary: z.string(),
  checks: z.array(
    z.object({
      kind: z.enum(["personality", "not_in_notes", "score_contradiction"]),
      sentence: z.string(),
      reason: z.string(),
    }),
  ),
});

export type AiDraftOutput = z.infer<typeof aiDraftSchema>;

// The AI answered, but the answer breaks a rule of docs/design.md (the route turns this into 502)
export class AiOutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiOutputError";
  }
}
