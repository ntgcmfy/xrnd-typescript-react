import { describe, expect, it } from "vitest";
import { normalizeSearch, pageNumbers, parsePage, totalPagesFor } from "./paging";

describe("pageNumbers", () => {
  it("page 1 of 10", () => expect(pageNumbers(1, 10)).toEqual([1, 2, "gap", 9, 10]));
  it("page 2 of 10", () => expect(pageNumbers(2, 10)).toEqual([2, 3, "gap", 9, 10]));
  it("no gap when adjacent", () => expect(pageNumbers(1, 4)).toEqual([1, 2, 3, 4]));
  it("last pages", () => {
    expect(pageNumbers(10, 10)).toEqual([10]);
    expect(pageNumbers(9, 10)).toEqual([9, 10]);
    expect(pageNumbers(8, 10)).toEqual([8, 9, 10]);
  });
  it("two pages", () => expect(pageNumbers(1, 2)).toEqual([1, 2]));
});

describe("helpers", () => {
  it("totalPagesFor", () => {
    expect(totalPagesFor(0)).toBe(1);
    expect(totalPagesFor(20)).toBe(1);
    expect(totalPagesFor(21)).toBe(2);
  });
  it("parsePage", () => {
    expect(parsePage(null)).toBe(1);
    expect(parsePage("abc")).toBe(1);
    expect(parsePage("0")).toBe(1);
    expect(parsePage("3")).toBe(3);
  });
  it("normalizeSearch", () => expect(normalizeSearch("  Ta Ro ")).toBe("taro"));
});
