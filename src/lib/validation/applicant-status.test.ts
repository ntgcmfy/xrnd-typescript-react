import { describe, expect, it } from "vitest";
import { applicantStatusSchema } from "./applicant";

describe("applicantStatusSchema", () => {
  it("accepts each status", () => {
    for (const status of ["inProgress", "offer", "rejected", "withdrawn"]) {
      expect(applicantStatusSchema.safeParse({ status }).success).toBe(true);
    }
  });

  it("rejects a missing or unknown status", () => {
    for (const body of [{}, { status: "hired" }, { status: 1 }]) {
      const r = applicantStatusSchema.safeParse(body);
      expect(r.success).toBe(false);
      if (!r.success) expect(r.error.issues[0].message).toBe("Choose a status.");
    }
  });
});
