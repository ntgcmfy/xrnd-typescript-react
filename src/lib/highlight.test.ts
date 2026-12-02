import { describe, expect, it } from "vitest";
import { findableQuotes, highlightSegments } from "@/lib/highlight";

const notes = "Alpha beta gamma. Delta beta.";

describe("findableQuotes", () => {
  it("keeps only quotes with the same words as the notes", () => {
    expect(findableQuotes(notes, ["beta gamma", "", "Delta", "beta delta", "Alpha gamma"])).toEqual(
      ["beta gamma", "Delta"],
    );
  });

  it("ignores a full stop or comma at the end of the quote", () => {
    expect(findableQuotes("He said a, and b. Next.", ["He said a.", "and b,"])).toEqual([
      "He said a.",
      "and b,",
    ]);
    expect(highlightSegments("He said a, and b.", ["He said a."])[0]).toEqual({
      text: "He said a",
      highlighted: true,
    });
  });

  it("does not match when lower-casing would change the text length", () => {
    expect(findableQuotes("İstanbul trip", ["istanbul trip"])).toEqual([]);
  });

  it("ignores upper/lower case", () => {
    expect(findableQuotes(notes, ["Beta", "delta beta"])).toEqual(["Beta", "delta beta"]);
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
