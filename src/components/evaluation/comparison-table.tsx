import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  CRITERIA,
  CRITERION_LABELS,
  RECOMMENDATION_LABELS,
  markExtremes,
  type Criterion,
  type Recommendation,
} from "@/lib/evaluation";
import { formatDate } from "@/lib/format";

export type ComparisonItem = {
  interviewId: number;
  interviewDate: Date | string;
  interviewer: string;
  scores: Record<Criterion, number>;
  recommendation: string;
  summary: string;
};

const recTone = { advance: "green", hold: "amber", reject: "rose" } as const;

const labelCell =
  "sticky left-0 z-10 w-32 min-w-32 border-r border-slate-200 bg-slate-50 px-3 py-3 text-left align-top text-sm font-semibold text-slate-800";
const cell = "w-48 min-w-48 px-3 py-3 align-top text-base text-ink";

// Side-by-side table of the evaluated interviews, oldest on the left.
export function ComparisonTable({ items }: { items: ComparisonItem[] }) {
  if (items.length < 2) {
    return (
      <p className="rounded-card border border-slate-200 bg-white p-5 text-base text-slate-700">
        Save evaluations of at least 2 interviews to compare them.
      </p>
    );
  }
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Comparison of interviews"
      className="overflow-x-auto rounded-card border border-slate-200/80 bg-white shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr className="border-b border-slate-200">
            <th scope="col" className={labelCell}>
              <span className="sr-only">Item</span>
            </th>
            {items.map((item) => (
              <th key={item.interviewId} scope="col" className={`${cell} text-left`}>
                <Link
                  href={`/interviews/${item.interviewId}/evaluation`}
                  className="block rounded-control font-semibold text-primary underline underline-offset-4 hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="block">{formatDate(item.interviewDate)}</span>
                  <span className="block truncate text-sm font-medium">{item.interviewer}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {CRITERIA.map((c) => {
            const marks = markExtremes(items.map((i) => i.scores[c]));
            return (
              <tr key={c}>
                <th scope="row" className={labelCell}>
                  {CRITERION_LABELS[c]}
                </th>
                {items.map((item, index) => (
                  <td key={item.interviewId} className={cell}>
                    <span className="text-xl font-bold tabular-nums">{item.scores[c]}</span>
                    {marks[index] && (
                      <span
                        className={`ml-2 text-xs font-medium ${marks[index] === "high" ? "text-emerald-700" : "text-slate-500"}`}
                      >
                        {marks[index] === "high" ? "▲ Highest" : "▼ Lowest"}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
          <tr>
            <th scope="row" className={labelCell}>
              Recommendation
            </th>
            {items.map((item) => (
              <td key={item.interviewId} className={cell}>
                <Badge tone={recTone[item.recommendation as Recommendation] ?? "slate"}>
                  {RECOMMENDATION_LABELS[item.recommendation as Recommendation] ??
                    item.recommendation}
                </Badge>
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={labelCell}>
              Summary
            </th>
            {items.map((item) => (
              <td key={item.interviewId} className={`${cell} text-sm leading-relaxed`}>
                {item.summary}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
