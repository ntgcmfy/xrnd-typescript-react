import { describe, expect, it } from "vitest";
import { applicantSchema, fieldErrors } from "./applicant";
import { evaluationFieldErrors, evaluationSchema } from "./evaluation";
import { interviewSchema } from "./interview";

describe("applicantSchema", () => {
  it("trims and defaults status", () => {
    const r = applicantSchema.parse({ name: " Taro ", position: "Dev" });
    expect(r).toEqual({ name: "Taro", position: "Dev", status: "inProgress" });
  });
  it("rejects spaces only and over 50 characters", () => {
    const r = applicantSchema.safeParse({ name: "   ", position: "a".repeat(51) });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(fieldErrors(r.error))).toEqual(["name", "position"]);
  });
  it("accepts exactly 50 characters", () => {
    expect(applicantSchema.safeParse({ name: "a".repeat(50), position: "x" }).success).toBe(true);
  });
  it("rejects an unknown status", () => {
    expect(applicantSchema.safeParse({ name: "a", position: "b", status: "x" }).success).toBe(
      false,
    );
  });
});

describe("interviewSchema", () => {
  const ok = { interviewDate: "2026-11-30", interviewer: "Sato", notes: "hello" };
  it("accepts valid input", () => {
    expect(interviewSchema.safeParse(ok).success).toBe(true);
  });
  it("rejects empty fields", () => {
    const r = interviewSchema.safeParse({ interviewDate: "", interviewer: " ", notes: "" });
    expect(r.success).toBe(false);
    if (!r.success)
      expect(Object.keys(fieldErrors(r.error))).toEqual(["interviewDate", "interviewer", "notes"]);
  });
  it("rejects notes over 10000", () => {
    expect(interviewSchema.safeParse({ ...ok, notes: "a".repeat(10001) }).success).toBe(false);
    expect(interviewSchema.safeParse({ ...ok, notes: "a".repeat(10000) }).success).toBe(true);
  });
  it("rejects an impossible date", () => {
    expect(interviewSchema.safeParse({ ...ok, interviewDate: "2026-13-45" }).success).toBe(false);
    expect(interviewSchema.safeParse({ ...ok, interviewDate: "2026-02-30" }).success).toBe(false);
  });
  it("tells an empty date from a wrong one", () => {
    const message = (interviewDate: string) => {
      const r = interviewSchema.safeParse({ ...ok, interviewDate });
      return r.success ? null : fieldErrors(r.error).interviewDate;
    };
    expect(message("")).toBe("Date is required.");
    expect(message("2026-02-30")).toBe("Enter a real date.");
  });
  it("accepts a real leap day", () => {
    expect(interviewSchema.safeParse({ ...ok, interviewDate: "2024-02-29" }).success).toBe(true);
  });
});

describe("evaluationSchema", () => {
  const ok = {
    scores: { communication: 4, skills: 3, problemSolving: 5, motivation: 2 },
    comments: { communication: "a", skills: "b", problemSolving: "c", motivation: "d" },
    strengths: "one\ntwo",
    concerns: "",
    recommendation: "hold",
    summary: "short",
  };
  const errorsOf = (input: unknown) => {
    const r = evaluationSchema.safeParse(input);
    return r.success ? null : evaluationFieldErrors(r.error);
  };

  it("accepts a full sheet and defaults evidence and check results", () => {
    const r = evaluationSchema.parse(ok);
    expect(r.evidence.skills).toEqual([]);
    expect(r.checkResults).toEqual([]);
  });
  it("reports missing and out-of-range values per field", () => {
    const errors = errorsOf({
      ...ok,
      scores: { ...ok.scores, communication: null, skills: 6 },
      comments: { ...ok.comments, motivation: "  " },
      recommendation: "",
      summary: "",
    });
    expect(Object.keys(errors ?? {}).sort()).toEqual([
      "comments.motivation",
      "recommendation",
      "scores.communication",
      "scores.skills",
      "summary",
    ]);
  });
  it("limits comment 80, summary 120 and 5 lines", () => {
    expect(errorsOf({ ...ok, summary: "a".repeat(121) })).toHaveProperty("summary");
    expect(errorsOf({ ...ok, summary: "a".repeat(120) })).toBeNull();
    expect(
      errorsOf({ ...ok, comments: { ...ok.comments, skills: "a".repeat(81) } }),
    ).toHaveProperty("comments.skills");
    expect(errorsOf({ ...ok, strengths: "1\n2\n3\n4\n5\n6" })).toHaveProperty("strengths");
    expect(errorsOf({ ...ok, concerns: "1\n2\n3\n4\n5" })).toBeNull();
  });
});
