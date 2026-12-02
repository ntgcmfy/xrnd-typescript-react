// Shared by the server (AI draft) and the evaluation sheet screen. No server-only code here.

export const CRITERIA = ["communication", "skills", "problemSolving", "motivation"] as const;
export type Criterion = (typeof CRITERIA)[number];

export const RECOMMENDATIONS = ["advance", "hold", "reject"] as const;
export type Recommendation = (typeof RECOMMENDATIONS)[number];

export const COMMENT_MAX = 80;
export const SUMMARY_MAX = 120;
export const LIST_MAX = 5;

export type CheckKind = "personality" | "scoreContradiction";
export type CheckResult = { kind: CheckKind; sentence: string; reason: string };

// What POST /api/interviews/[id]/evaluation/draft returns
export type DraftResult = {
  scores: Record<Criterion, number | null>;
  comments: Record<Criterion, string>;
  strengths: string;
  concerns: string;
  recommendation: Recommendation;
  summary: string;
  evidence: Record<Criterion, string[]>;
  checkResults: CheckResult[];
};

export type DraftLanguage = "ja" | "en";

// Which scores in one row of the comparison table are the highest / lowest.
// Nothing is marked when all scores are equal.
export function markExtremes(scores: number[]): ("high" | "low" | null)[] {
  const max = Math.max(...scores);
  const min = Math.min(...scores);
  if (scores.length === 0 || max === min) return scores.map(() => null);
  return scores.map((s) => (s === max ? "high" : s === min ? "low" : null));
}

// The saved sheet as the screen uses it (same shape the form fills in)
export type SavedSheet = {
  scores: Record<Criterion, number>;
  comments: Record<Criterion, string>;
  strengths: string;
  concerns: string;
  recommendation: Recommendation;
  summary: string;
  evidence: Record<Criterion, string[]>;
  checkResults: CheckResult[];
};
