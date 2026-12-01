// Pure helpers for the evidence highlight in the notes box.

export type Segment = { text: string; highlighted: boolean };

// The AI often ends a quote with its own full stop where the notes continue with a comma,
// so spaces and end punctuation are not part of the match.
export function trimQuote(quote: string): string {
  return quote.trim().replace(/[\s.,;:!?、。，；：！？]+$/u, "");
}

// Position of the quote in the notes, ignoring upper/lower case (so a quote that only changes a
// capital letter at the start still counts). The words themselves must match exactly.
export function indexOfQuote(notes: string, rawQuote: string, from = 0): number {
  const quote = trimQuote(rawQuote);
  if (quote.length === 0) return -1;
  const exact = notes.indexOf(quote, from);
  if (exact !== -1) return exact;
  const lowerNotes = notes.toLowerCase();
  // Lower-casing must not shift positions, or the highlight would land in the wrong place
  if (lowerNotes.length !== notes.length || quote.toLowerCase().length !== quote.length) return -1;
  return lowerNotes.indexOf(quote.toLowerCase(), from);
}

// Quotes found in the notes: same words, ignoring case and end punctuation (empty quotes never count)
export function findableQuotes(notes: string, quotes: string[]): string[] {
  return quotes.filter((q) => q.length > 0 && indexOfQuote(notes, q) !== -1);
}

// Splits the notes into pieces; every place where a quote occurs is highlighted.
// Overlapping or touching matches are merged into one highlighted piece.
export function highlightSegments(notes: string, quotes: string[]): Segment[] {
  const ranges: Array<[number, number]> = [];
  for (const quote of findableQuotes(notes, quotes)) {
    let from = 0;
    for (;;) {
      const start = indexOfQuote(notes, quote, from);
      if (start === -1) break;
      const length = trimQuote(quote).length;
      ranges.push([start, start + length]);
      from = start + length;
    }
  }
  if (ranges.length === 0) return [{ text: notes, highlighted: false }];

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([range[0], range[1]]);
  }

  const segments: Segment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) segments.push({ text: notes.slice(cursor, start), highlighted: false });
    segments.push({ text: notes.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < notes.length) segments.push({ text: notes.slice(cursor), highlighted: false });
  return segments;
}
