export const PAGE_SIZE = 8;

// Lower-case and drop all spaces so "ta ro" matches "Taro".
export function normalizeSearch(text: string): string {
  return text.replace(/\s+/g, "").toLowerCase();
}

export function parsePage(value: string | null | undefined): number {
  if (!value || !/^\d{1,9}$/.test(value)) return 1;
  return Math.max(1, Number(value));
}

export function totalPagesFor(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE));
}

// Up to 4 pages: every page number. More than 4: start at the current page: current, current+1, "gap", n-1, n (none before current).
export function pageNumbers(current: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 4) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const result: (number | "gap")[] = [];
  const wanted = [current, current + 1, totalPages - 1, totalPages].filter(
    (p) => p >= current && p <= totalPages,
  );
  const unique = [...new Set(wanted)].sort((a, b) => a - b);
  unique.forEach((p, i) => {
    if (i > 0 && p - unique[i - 1] > 1) result.push("gap");
    result.push(p);
  });
  return result;
}
