import { AiOutputError, type AiDraftOutput } from "@/lib/ai/draft-schema";
import {
  COMMENT_MAX,
  CRITERIA,
  LIST_MAX,
  RECOMMENDATIONS,
  SUMMARY_MAX,
  type CheckResult,
  type Criterion,
  type DraftResult,
  type Recommendation,
} from "@/lib/evaluation";

const KIND_MAP = {
  personality: "personality",
  not_in_notes: "notInNotes",
  score_contradiction: "scoreContradiction",
} as const;

// Pure check of the AI answer against docs/design.md. Throws AiOutputError when a rule is broken.
// Quotes not found word for word in the notes are removed and reported as "notInNotes" (not a failure).
export function verifyDraft(output: AiDraftOutput, notes: string): DraftResult {
  if (output.criteria.length !== CRITERIA.length) {
    throw new AiOutputError("Expected 4 criteria");
  }
  if (!(RECOMMENDATIONS as readonly string[]).includes(output.recommendation)) {
    throw new AiOutputError("Bad recommendation");
  }
  if (output.summary.length > SUMMARY_MAX) throw new AiOutputError("Summary too long");
  if (output.strengths.length > LIST_MAX) throw new AiOutputError("Too many strengths");
  if (output.concerns.length > LIST_MAX) throw new AiOutputError("Too many concerns");

  const scores = {} as Record<Criterion, number | null>;
  const comments = {} as Record<Criterion, string>;
  const evidence = {} as Record<Criterion, string[]>;
  const checkResults: CheckResult[] = [];

  CRITERIA.forEach((criterion, index) => {
    const item = output.criteria[index];
    const score = item.score;
    if (score !== null && !(Number.isInteger(score) && score >= 1 && score <= 5)) {
      throw new AiOutputError("Bad score");
    }
    if (item.comment.length > COMMENT_MAX) throw new AiOutputError("Comment too long");
    if (item.evidence.length > 3) throw new AiOutputError("Too many quotes");

    scores[criterion] = score;
    comments[criterion] = item.comment;
    // No quotes when the notes do not cover the criterion
    const kept: string[] = [];
    if (score !== null) {
      for (const quote of item.evidence) {
        if (quote.length > 0 && notes.includes(quote)) {
          kept.push(quote);
        } else {
          checkResults.push({
            kind: "notInNotes",
            sentence: quote,
            reason: "This quote was not found in the notes.",
          });
        }
      }
    }
    evidence[criterion] = kept;
  });

  for (const check of output.checks) {
    checkResults.push({
      kind: KIND_MAP[check.kind],
      sentence: check.sentence,
      reason: check.reason,
    });
  }

  const oneLine = (list: string[]) =>
    list
      .map((s) => s.replace(/\s*[\r\n]+\s*/g, " ").trim())
      .filter((s) => s.length > 0)
      .join("\n");

  return {
    scores,
    comments,
    strengths: oneLine(output.strengths),
    concerns: oneLine(output.concerns),
    recommendation: output.recommendation as Recommendation,
    summary: output.summary,
    evidence,
    checkResults,
  };
}
