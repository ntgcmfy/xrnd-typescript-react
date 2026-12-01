// Shared by the server (AI draft) and the evaluation sheet screen. No server-only code here.

export const CRITERIA = ["communication", "skills", "problemSolving", "motivation"] as const;
export type Criterion = (typeof CRITERIA)[number];

export const CRITERION_LABELS: Record<Criterion, string> = {
  communication: "Communication",
  skills: "Job skills and experience",
  problemSolving: "Problem solving",
  motivation: "Motivation",
};

export const RECOMMENDATIONS = ["advance", "hold", "reject"] as const;
export type Recommendation = (typeof RECOMMENDATIONS)[number];

export const COMMENT_MAX = 80;
export const SUMMARY_MAX = 120;
export const LIST_MAX = 5;

export type CheckKind = "personality" | "notInNotes" | "scoreContradiction";
export type CheckResult = { kind: CheckKind; sentence: string; reason: string };

export const CHECK_KIND_LABELS: Record<CheckKind, string> = {
  personality: "Personality judgment",
  notInNotes: "Not in the notes",
  scoreContradiction: "Score contradicts comment",
};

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
