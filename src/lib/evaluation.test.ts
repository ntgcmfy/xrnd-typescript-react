import { describe, expect, it } from "vitest";
import { markExtremes } from "./evaluation";

describe("markExtremes", () => {
  it("marks the highest and lowest", () => {
    expect(markExtremes([3, 5, 1, 3])).toEqual([null, "high", "low", null]);
  });
  it("marks ties", () => {
    expect(markExtremes([5, 2, 5])).toEqual(["high", "low", "high"]);
  });
  it("marks nothing when all are equal or empty", () => {
    expect(markExtremes([4, 4])).toEqual([null, null]);
    expect(markExtremes([])).toEqual([]);
  });
});
