import { describe, expect, it } from "vitest";
import { findableQuotes, highlightSegments } from "@/lib/highlight";

const notes = "Alpha beta gamma. Delta beta.";

describe("findableQuotes", () => {
  it("keeps only quotes found word for word", () => {
    expect(findableQuotes(notes, ["beta gamma", "Beta", "", "Delta"])).toEqual([
      "beta gamma",
      "Delta",
    ]);
  });
});

describe("highlightSegments", () => {
  it("returns one plain segment without findable quotes", () => {
    expect(highlightSegments(notes, ["nothing"])).toEqual([{ text: notes, highlighted: false }]);
    expect(highlightSegments(notes, [])).toEqual([{ text: notes, highlighted: false }]);
  });

  it("highlights every occurrence", () => {
    const segments = highlightSegments(notes, ["beta"]);
    expect(segments.filter((s) => s.highlighted).map((s) => s.text)).toEqual(["beta", "beta"]);
    expect(segments.map((s) => s.text).join("")).toBe(notes);
  });

  it("merges overlapping quotes", () => {
    const segments = highlightSegments(notes, ["Alpha beta", "beta gamma"]);
    expect(segments[0]).toEqual({ text: "Alpha beta gamma", highlighted: true });
    expect(segments.map((s) => s.text).join("")).toBe(notes);
  });

  it("handles a quote at the very start and end", () => {
    const segments = highlightSegments("abc", ["abc"]);
    expect(segments).toEqual([{ text: "abc", highlighted: true }]);
  });
});
