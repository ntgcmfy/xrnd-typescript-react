"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import { SpinnerIcon } from "@/components/ui/icons";
import { highlightSegments, findableQuotes } from "@/lib/highlight";
import {
  CHECK_KIND_LABELS,
  COMMENT_MAX,
  CRITERIA,
  CRITERION_LABELS,
  RECOMMENDATIONS,
  SUMMARY_MAX,
  type CheckKind,
  type CheckResult,
  type Criterion,
  type DraftResult,
} from "@/lib/evaluation";

const DRAFT_ERROR = "Could not create the draft. Please try again.";
const EMPTY_NOTES_ERROR = "The notes are empty. Add notes before creating a draft.";

const emptyRecord = <T,>(value: T) =>
  Object.fromEntries(CRITERIA.map((c) => [c, value])) as Record<Criterion, T>;

const kindTone: Record<CheckKind, "amber" | "rose" | "slate"> = {
  personality: "amber",
  notInNotes: "rose",
  scoreContradiction: "slate",
};

// Evaluation sheet: read-only notes with evidence highlight, and the form the AI draft fills in.
// Nothing is saved here (saving comes in Task 3).
export function EvaluationSheet({ interviewId, notes }: { interviewId: number; notes: string }) {
  const [scores, setScores] = useState<Record<Criterion, string>>(emptyRecord(""));
  const [comments, setComments] = useState<Record<Criterion, string>>(emptyRecord(""));
  const [strengths, setStrengths] = useState("");
  const [concerns, setConcerns] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [summary, setSummary] = useState("");
  const [evidence, setEvidence] = useState<Record<Criterion, string[]>>(emptyRecord([]));
  const [checkResults, setCheckResults] = useState<CheckResult[]>([]);
  const [hasDraft, setHasDraft] = useState(false);

  const [active, setActive] = useState<Criterion | null>(null);
  const [pending, setPending] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const firstMarkRef = useRef<HTMLElement>(null);

  const hasContent =
    CRITERIA.some((c) => scores[c] !== "" || comments[c].trim() !== "") ||
    [strengths, concerns, recommendation, summary].some((v) => v.trim() !== "");

  const segments = active ? highlightSegments(notes, evidence[active]) : null;

  // Center the first quote in the notes box. Only the box scrolls, never the page.
  useEffect(() => {
    const box = boxRef.current;
    const mark = firstMarkRef.current;
    if (!active || !box || !mark) return;
    const top = mark.offsetTop - box.clientHeight / 2 + mark.offsetHeight / 2;
    box.scrollTo({ top: Math.max(0, top) });
  }, [active, evidence]);

  async function createDraft() {
    setAsking(false);
    setError(null);
    setPending(true);
    try {
      const response = await fetch(`/api/interviews/${interviewId}/evaluation/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: "en" }),
      });
      if (response.status === 400) {
        const body = await response.json().catch(() => ({}));
        setError(body?.errors?.notes ?? DRAFT_ERROR);
        return;
      }
      if (!response.ok) {
        setError(DRAFT_ERROR);
        return;
      }
      const draft = (await response.json()) as DraftResult;
      setScores(
        Object.fromEntries(CRITERIA.map((c) => [c, draft.scores[c]?.toString() ?? ""])) as Record<
          Criterion,
          string
        >,
      );
      setComments(draft.comments);
      setStrengths(draft.strengths);
      setConcerns(draft.concerns);
      setRecommendation(draft.recommendation);
      setSummary(draft.summary);
      setEvidence(draft.evidence);
      setCheckResults(draft.checkResults);
      setHasDraft(true);
      setActive(null);
    } catch {
      setError(DRAFT_ERROR);
    } finally {
      setPending(false);
    }
  }

  function onAiDraft() {
    setError(null);
    if (notes.trim() === "") {
      setError(EMPTY_NOTES_ERROR);
      return;
    }
    if (hasContent) {
      setAsking(true);
      return;
    }
    void createDraft();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <Card>
        <h2 className="mb-3 text-xl font-bold text-ink">Interview notes</h2>
        <div
          ref={boxRef}
          tabIndex={0}
          role="region"
          aria-label="Interview notes"
          data-testid="notes-box"
          className="relative h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-control border border-slate-200 bg-white p-4 text-base leading-[1.7] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-[32rem]"
        >
          {segments
            ? segments.map((segment, index) => {
                if (!segment.highlighted) return <span key={index}>{segment.text}</span>;
                const isFirst = segments.findIndex((s) => s.highlighted) === index;
                return (
                  <mark
                    key={index}
                    ref={isFirst ? firstMarkRef : undefined}
                    className="rounded-sm bg-yellow-200 text-ink"
                  >
                    {segment.text}
                  </mark>
                );
              })
            : notes}
        </div>
      </Card>

      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-card border border-ai/20 bg-ai-soft p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ai" onClick={onAiDraft} disabled={pending}>
              AI draft
            </Button>
            <Badge tone="ai">Draft</Badge>
            {pending && (
              <p role="status" className="flex items-center gap-2 text-sm text-ai">
                <SpinnerIcon className="size-5" />
                Creating the draft…
              </p>
            )}
          </div>
          {asking && (
            <div
              role="alertdialog"
              aria-label="Confirm replace"
              className="flex flex-col gap-3 rounded-control border border-ai/30 bg-white p-4"
            >
              <p className="text-sm font-semibold text-ink">
                Replace the current content with a new draft?
              </p>
              <div className="flex gap-2">
                <Button variant="ai" onClick={() => void createDraft()}>
                  Yes
                </Button>
                <Button autoFocus onClick={() => setAsking(false)}>
                  No
                </Button>
              </div>
            </div>
          )}
          {error && <ErrorText>{error}</ErrorText>}
        </section>

        {CRITERIA.map((c) => {
          const findable = findableQuotes(notes, evidence[c]);
          const isActive = active === c;
          return (
            <Card key={c} className="flex flex-col gap-3" aria-labelledby={`${c}-title`}>
              <h3 id={`${c}-title`} className="text-lg font-bold text-ink">
                {CRITERION_LABELS[c]}
              </h3>
              <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                <Field label="Score" htmlFor={`${c}-score`}>
                  <select
                    id={`${c}-score`}
                    value={scores[c]}
                    onChange={(e) => setScores({ ...scores, [c]: e.target.value })}
                    className={inputClass}
                  >
                    <option value=""></option>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Comment" htmlFor={`${c}-comment`}>
                  <input
                    id={`${c}-comment`}
                    value={comments[c]}
                    maxLength={COMMENT_MAX}
                    onChange={(e) => setComments({ ...comments, [c]: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  disabled={findable.length === 0}
                  aria-pressed={isActive}
                  aria-label={`${isActive ? "Hide" : "Show"} evidence: ${CRITERION_LABELS[c]}`}
                  onClick={() => setActive(isActive ? null : c)}
                >
                  {isActive ? "Hide evidence" : "Show evidence"}
                </Button>
                {findable.length === 0 && (
                  <span className="text-sm text-slate-600">No evidence found</span>
                )}
              </div>
            </Card>
          );
        })}

        <Card className="flex flex-col gap-4">
          <Field label="Strengths" htmlFor="strengths" hint="One per line, up to 5 lines.">
            <textarea
              id="strengths"
              rows={4}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Concerns" htmlFor="concerns" hint="One per line, up to 5 lines.">
            <textarea
              id="concerns"
              rows={4}
              value={concerns}
              onChange={(e) => setConcerns(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Recommendation (draft)" htmlFor="recommendation">
            <select
              id="recommendation"
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              className={inputClass}
            >
              <option value=""></option>
              {RECOMMENDATIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <p className="rounded-control bg-ai-soft px-3 py-2 text-sm font-medium text-ai">
            This is only a draft. The final decision is yours.
          </p>
          <Field label="Summary" htmlFor="summary">
            <input
              id="summary"
              value={summary}
              maxLength={SUMMARY_MAX}
              onChange={(e) => setSummary(e.target.value)}
              className={inputClass}
            />
          </Field>
        </Card>

        <Card>
          <h3 className="mb-3 text-lg font-bold text-ink">Check results</h3>
          {!hasDraft ? (
            <p className="text-base text-slate-700">Press AI draft to create a sheet.</p>
          ) : checkResults.length === 0 ? (
            <p className="text-base text-slate-700">Nothing to flag.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {checkResults.map((item, index) => (
                <li key={index} className="flex flex-col gap-1">
                  <div>
                    <Badge tone={kindTone[item.kind]}>{CHECK_KIND_LABELS[item.kind]}</Badge>
                  </div>
                  <p className="text-base text-ink">{item.sentence}</p>
                  <p className="text-sm text-slate-600">{item.reason}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
