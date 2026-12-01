// Pure helpers for the evidence highlight in the notes box.

export type Segment = { text: string; highlighted: boolean };

// Quotes that appear word for word in the notes (empty quotes never count)
export function findableQuotes(notes: string, quotes: string[]): string[] {
  return quotes.filter((q) => q.length > 0 && notes.includes(q));
}

// Splits the notes into pieces; every place where a quote occurs is highlighted.
// Overlapping or touching matches are merged into one highlighted piece.
export function highlightSegments(notes: string, quotes: string[]): Segment[] {
  const ranges: Array<[number, number]> = [];
  for (const quote of findableQuotes(notes, quotes)) {
    let from = 0;
    for (;;) {
      const start = notes.indexOf(quote, from);
      if (start === -1) break;
      ranges.push([start, start + quote.length]);
      from = start + quote.length;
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
