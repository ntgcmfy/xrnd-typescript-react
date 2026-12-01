import { describe, expect, it } from "vitest";
import type { AiDraftOutput } from "@/lib/ai/draft-schema";
import { AiOutputError } from "@/lib/ai/draft-schema";
import { verifyDraft } from "@/lib/ai/verify-draft";

const notes = "I handled about 30 accounts. I like your product.\nSeemed nervous.";

function output(overrides: Partial<AiDraftOutput> = {}): AiDraftOutput {
  return {
    criteria: [
      { score: 4, comment: "Clear.", evidence: ["I handled about 30 accounts"] },
      { score: 3, comment: "Okay.", evidence: [] },
      { score: null, comment: "Not covered.", evidence: [] },
      { score: 5, comment: "Strong.", evidence: ["I like your product"] },
    ],
    strengths: ["One", "Two"],
    concerns: [],
    recommendation: "advance",
    summary: "Short summary.",
    checks: [{ kind: "personality", sentence: "Seemed nervous.", reason: "Impression." }],
    ...overrides,
  };
}

describe("verifyDraft", () => {
  it("maps a valid answer and joins lists with line breaks", () => {
    const result = verifyDraft(output(), notes);
    expect(result.scores).toEqual({
      communication: 4,
      skills: 3,
      problemSolving: null,
      motivation: 5,
    });
    expect(result.strengths).toBe("One\nTwo");
    expect(result.concerns).toBe("");
    expect(result.evidence.communication).toEqual(["I handled about 30 accounts"]);
    expect(result.checkResults).toEqual([
      { kind: "personality", sentence: "Seemed nervous.", reason: "Impression." },
    ]);
  });

  it("removes quotes not found word for word and reports them as notInNotes", () => {
    const result = verifyDraft(
      output({
        criteria: [
          { score: 4, comment: "a", evidence: ["I handled 30 accounts", "I like your product"] },
          { score: 3, comment: "b", evidence: [] },
          { score: 3, comment: "c", evidence: [] },
          { score: 3, comment: "d", evidence: [] },
        ],
        checks: [],
      }),
      notes,
    );
    expect(result.evidence.communication).toEqual(["I like your product"]);
    expect(result.checkResults).toEqual([
      expect.objectContaining({ kind: "notInNotes", sentence: "I handled 30 accounts" }),
    ]);
  });

  it("drops quotes of a criterion with a null score", () => {
    const base = output();
    base.criteria[2] = { score: null, comment: "x", evidence: ["I like your product"] };
    const result = verifyDraft(base, notes);
    expect(result.evidence.problemSolving).toEqual([]);
  });

  it("maps check kinds", () => {
    const result = verifyDraft(
      output({
        checks: [
          { kind: "not_in_notes", sentence: "a", reason: "r" },
          { kind: "score_contradiction", sentence: "b", reason: "r" },
        ],
      }),
      notes,
    );
    expect(result.checkResults.map((c) => c.kind)).toEqual(["notInNotes", "scoreContradiction"]);
  });

  it.each([
    ["not 4 criteria", output({ criteria: output().criteria.slice(0, 3) })],
    ["bad score 0", withScore(0)],
    ["bad score 6", withScore(6)],
    ["fractional score", withScore(2.5)],
    ["long comment", withComment("a".repeat(81))],
    ["long summary", output({ summary: "a".repeat(121) })],
    ["bad recommendation", output({ recommendation: "maybe" })],
    ["too many strengths", output({ strengths: ["1", "2", "3", "4", "5", "6"] })],
    ["too many concerns", output({ concerns: ["1", "2", "3", "4", "5", "6"] })],
  ])("throws AiOutputError for %s", (_name, bad) => {
    expect(() => verifyDraft(bad, notes)).toThrow(AiOutputError);
  });

  it("accepts the limits exactly", () => {
    expect(() =>
      verifyDraft(output({ summary: "a".repeat(120), recommendation: "reject" }), notes),
    ).not.toThrow();
    expect(() => verifyDraft(withComment("a".repeat(80)), notes)).not.toThrow();
  });
});

function withScore(score: number): AiDraftOutput {
  const base = output();
  base.criteria[0] = { ...base.criteria[0], score };
  return base;
}

function withComment(comment: string): AiDraftOutput {
  const base = output();
  base.criteria[0] = { ...base.criteria[0], comment };
  return base;
}
