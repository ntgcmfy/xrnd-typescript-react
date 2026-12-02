import { describe, expect, it } from "vitest";
import { normalizeSearch, pageNumbers, parsePage, totalPagesFor } from "./paging";

describe("pageNumbers", () => {
  it("page 1 of 10", () => expect(pageNumbers(1, 10)).toEqual([1, 2, "gap", 9, 10]));
  it("page 2 of 10", () => expect(pageNumbers(2, 10)).toEqual([2, 3, "gap", 9, 10]));
  it("gap skips page 3 of 5", () => expect(pageNumbers(1, 5)).toEqual([1, 2, "gap", 4, 5]));
  it("last pages", () => {
    expect(pageNumbers(10, 10)).toEqual([10]);
    expect(pageNumbers(9, 10)).toEqual([9, 10]);
    expect(pageNumbers(8, 10)).toEqual([8, 9, 10]);
  });
  it("4 pages or fewer show every page", () => {
    expect(pageNumbers(1, 2)).toEqual([1, 2]);
    expect(pageNumbers(2, 2)).toEqual([1, 2]);
    expect(pageNumbers(3, 4)).toEqual([1, 2, 3, 4]);
  });
  it("5 pages start at the current page", () => expect(pageNumbers(2, 5)).toEqual([2, 3, 4, 5]));
});

describe("helpers", () => {
  it("totalPagesFor", () => {
    expect(totalPagesFor(0)).toBe(1);
    expect(totalPagesFor(8)).toBe(1);
    expect(totalPagesFor(9)).toBe(2);
  });
  it("parsePage", () => {
    expect(parsePage(null)).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("3")).toBe(3);
  });
  it("normalizeSearch", () => expect(normalizeSearch("  Ta Ro ")).toBe("taro"));
});
