import { describe, expect, it } from "vitest";
import type { AiDraftOutput } from "@/lib/ai/draft-schema";
import { AiOutputError } from "@/lib/ai/draft-schema";
import { verifyDraft } from "@/lib/ai/verify-draft";

const notes = "I handled about 30 accounts. I like your product.\nSeemed nervous.";

function output(overrides: Partial<AiDraftOutput> = {}): AiDraftOutput {
  return {
    criteria: {
      communication: { score: 4, comment: "Clear.", evidence: ["I handled about 30 accounts"] },
      skills: { score: 3, comment: "Okay.", evidence: [] },
      problemSolving: { score: null, comment: "Not covered.", evidence: [] },
      motivation: { score: 5, comment: "Strong.", evidence: ["I like your product"] },
    },
    strengths: ["One", "Two"],
    concerns: [],
    recommendation: "advance",
    summary: "Short summary.",
    checks: [{ kind: "personality", sentence: "Seemed nervous.", reason: "Impression." }],
    ...overrides,
  };
}

describe("verifyDraft quote matching", () => {
  function withQuote(quote: string): AiDraftOutput {
    return output({
      criteria: {
        communication: { score: 4, comment: "Clear.", evidence: [quote] },
        skills: { score: 3, comment: "Okay.", evidence: [] },
        problemSolving: { score: null, comment: "Not covered.", evidence: [] },
        motivation: { score: 5, comment: "Strong.", evidence: [] },
      },
      checks: [],
    });
  }

  it("keeps a quote that differs only in capital letters", () => {
    const result = verifyDraft(withQuote("i HANDLED about 30 accounts"), notes);
    expect(result.evidence.communication).toEqual(["i HANDLED about 30 accounts"]);
    expect(result.checkResults).toEqual([]);
  });

  it("keeps a quote with a trailing full stop and stores it without the stop", () => {
    const result = verifyDraft(
      withQuote("I handled about 30 accounts."),
      "I handled about 30 accounts, then left.",
    );
    expect(result.evidence.communication).toEqual(["I handled about 30 accounts"]);
    expect(result.checkResults).toEqual([]);
  });

  it("still rejects a quote with different words or word order", () => {
    for (const quote of ["I managed about 30 accounts", "30 accounts about handled"]) {
      const result = verifyDraft(withQuote(quote), notes);
      expect(result.evidence.communication).toEqual([]);
      expect(result.checkResults).toEqual([]);
    }
  });

  it("rejects a quote that is only punctuation or spaces", () => {
    const result = verifyDraft(withQuote(" . "), notes);
    expect(result.evidence.communication).toEqual([]);
    expect(result.checkResults).toEqual([]);
  });
});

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

  it("removes quotes not found in the notes without reporting them", () => {
    const result = verifyDraft(
      output({
        criteria: {
          communication: {
            score: 4,
            comment: "a",
            evidence: ["I handled 30 accounts", "I like your product"],
          },
          skills: { score: 3, comment: "b", evidence: [] },
          problemSolving: { score: 3, comment: "c", evidence: [] },
          motivation: { score: 3, comment: "d", evidence: [] },
        },
        checks: [],
      }),
      notes,
    );
    expect(result.evidence.communication).toEqual(["I like your product"]);
    expect(result.checkResults).toEqual([]);
  });

  it("drops quotes of a criterion with a null score", () => {
    const base = output();
    base.criteria.problemSolving = { score: null, comment: "x", evidence: ["I like your product"] };
    const result = verifyDraft(base, notes);
    expect(result.evidence.problemSolving).toEqual([]);
  });

  it("maps check kinds", () => {
    const result = verifyDraft(
      output({
        checks: [
          { kind: "personality", sentence: "a", reason: "r" },
          { kind: "score_contradiction", sentence: "b", reason: "r" },
        ],
      }),
      notes,
    );
    expect(result.checkResults.map((c) => c.kind)).toEqual(["personality", "scoreContradiction"]);
  });

  it.each([
    ["missing criterion", withMissingCriterion()],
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
  base.criteria.communication = { ...base.criteria.communication, score };
  return base;
}

function withComment(comment: string): AiDraftOutput {
  const base = output();
  base.criteria.communication = { ...base.criteria.communication, comment };
  return base;
}

function withMissingCriterion(): AiDraftOutput {
  const base = output();
  const { motivation: _motivation, ...rest } = base.criteria;
  return { ...base, criteria: rest as AiDraftOutput["criteria"] };
}
