import { describe, expect, it } from "vitest";
import { applicantSchema, fieldErrors } from "./applicant";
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
