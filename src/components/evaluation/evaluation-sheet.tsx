"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { AutoTextarea } from "@/components/ui/auto-textarea";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Card } from "@/components/ui/card";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import { EyeIcon, SpinnerIcon } from "@/components/ui/icons";
import { highlightSegments, findableQuotes } from "@/lib/highlight";
import { useI18n } from "@/lib/i18n/provider";
import {
  COMMENT_MAX,
  CRITERIA,
  RECOMMENDATIONS,
  SUMMARY_MAX,
  type CheckKind,
  type CheckResult,
  type Criterion,
  type DraftResult,
  type SavedSheet,
} from "@/lib/evaluation";

const emptyRecord = <T,>(value: T) =>
  Object.fromEntries(CRITERIA.map((c) => [c, value])) as Record<Criterion, T>;

const kindTone: Record<CheckKind, "amber" | "slate"> = {
  personality: "amber",
  scoreContradiction: "slate",
};

// Evaluation sheet: read-only notes with evidence highlight, and the form the AI draft fills in.
// The AI draft only fills the form; "Save" stores it (one sheet per interview).
export function EvaluationSheet({
  interviewId,
  notes,
  initial,
}: {
  interviewId: number;
  notes: string;
  initial: SavedSheet | null;
}) {
  const { lang, t, tm } = useI18n();
  const DRAFT_ERROR = t("eval.draftError");
  const EMPTY_NOTES_ERROR = t("eval.emptyNotes");
  const SAVE_ERROR = t("common.saveFailed");
  const [scores, setScores] = useState<Record<Criterion, string>>(
    initial
      ? (Object.fromEntries(CRITERIA.map((c) => [c, String(initial.scores[c])])) as Record<
          Criterion,
          string
        >)
      : emptyRecord(""),
  );
  const [comments, setComments] = useState<Record<Criterion, string>>(
    initial ? initial.comments : emptyRecord(""),
  );
  const [strengths, setStrengths] = useState(initial?.strengths ?? "");
  const [concerns, setConcerns] = useState(initial?.concerns ?? "");
  const [recommendation, setRecommendation] = useState<string>(initial?.recommendation ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [evidence, setEvidence] = useState<Record<Criterion, string[]>>(
    initial ? initial.evidence : emptyRecord([]),
  );
  const [checkResults, setCheckResults] = useState<CheckResult[]>(initial?.checkResults ?? []);
  const [hasDraft, setHasDraft] = useState(initial !== null);
  const [isSaved, setIsSaved] = useState(initial !== null);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [active, setActive] = useState<Criterion | null>(null);
  const [activeCheck, setActiveCheck] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const boxRef = useRef<HTMLDivElement>(null);
  const firstMarkRef = useRef<HTMLElement>(null);

  const hasContent =
    CRITERIA.some((c) => scores[c] !== "" || comments[c].trim() !== "") ||
    [strengths, concerns, recommendation, summary].some((v) => v.trim() !== "");

  const checkSentence = activeCheck !== null ? checkResults[activeCheck]?.sentence : undefined;
  const quotes = active ? evidence[active] : checkSentence ? [checkSentence] : null;
  const segments = quotes ? highlightSegments(notes, quotes) : null;
  const markClass = active ? "bg-yellow-200" : "bg-orange-200";

  // Center the first quote in the notes box. Only the box scrolls, never the page.
  useEffect(() => {
    const box = boxRef.current;
    const mark = firstMarkRef.current;
    if ((!active && activeCheck === null) || !box || !mark) return;
    const top = mark.offsetTop - box.clientHeight / 2 + mark.offsetHeight / 2;
    box.scrollTo({ top: Math.max(0, top) });
  }, [active, activeCheck, evidence]);

  async function save() {
    setSaveError(null);
    setSavedMessage(false);
    setSaving(true);
    try {
      const response = await fetch(`/api/interviews/${interviewId}/evaluation`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scores: Object.fromEntries(
            CRITERIA.map((c) => [c, scores[c] === "" ? null : Number(scores[c])]),
          ),
          comments,
          strengths,
          concerns,
          recommendation,
          summary,
          evidence,
          checkResults,
        }),
      });
      if (response.status === 400) {
        const body = await response.json().catch(() => ({}));
        setErrors(body?.errors ?? {});
        return;
      }
      if (!response.ok) {
        setSaveError(SAVE_ERROR);
        return;
      }
      setErrors({});
      setIsSaved(true);
      setHasDraft(true);
      setSavedMessage(true);
    } catch {
      setSaveError(SAVE_ERROR);
    } finally {
      setSaving(false);
    }
  }

  async function deleteSheet() {
    const response = await fetch(`/api/interviews/${interviewId}/evaluation`, {
      method: "DELETE",
    });
    if (!response.ok && response.status !== 404)
      throw new Error(`Delete failed: ${response.status}`);
    setScores(emptyRecord(""));
    setComments(emptyRecord(""));
    setStrengths("");
    setConcerns("");
    setRecommendation("");
    setSummary("");
    setEvidence(emptyRecord([]));
    setCheckResults([]);
    setHasDraft(false);
    setIsSaved(false);
    setSavedMessage(false);
    setSaveError(null);
    setErrors({});
    setActive(null);
    setActiveCheck(null);
  }

  async function createDraft() {
    setAsking(false);
    setError(null);
    setPending(true);
    try {
      const response = await fetch(`/api/interviews/${interviewId}/evaluation/draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang }),
      });
      if (response.status === 400) {
        const body = await response.json().catch(() => ({}));
        setError(body?.errors?.notes ? tm(body.errors.notes) : DRAFT_ERROR);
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
      setErrors({});
      setSavedMessage(false);
      setActive(null);
      setActiveCheck(null);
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
      <Card className="lg:sticky lg:top-4">
        <h2 className="mb-3 text-xl font-bold text-ink">{t("eval.notesTitle")}</h2>
        <div
          ref={boxRef}
          tabIndex={0}
          role="region"
          aria-label={t("eval.notesTitle")}
          data-testid="notes-box"
          className="relative h-80 overflow-y-auto whitespace-pre-wrap break-words rounded-control border border-slate-200 bg-white p-4 text-base leading-[1.7] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:h-[calc(100vh-10rem)]"
        >
          {segments
            ? segments.map((segment, index) => {
                if (!segment.highlighted) return <span key={index}>{segment.text}</span>;
                const isFirst = segments.findIndex((s) => s.highlighted) === index;
                return (
                  <mark
                    key={index}
                    ref={isFirst ? firstMarkRef : undefined}
                    className={`rounded-sm ${markClass} text-ink`}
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
              {t("eval.aiDraft")}
            </Button>
            <Badge tone="ai">{t("eval.draftBadge")}</Badge>
            {pending && (
              <p role="status" className="flex items-center gap-2 text-sm text-ai">
                <SpinnerIcon className="size-5" />
                {t("eval.creating")}
              </p>
            )}
          </div>
          {asking && (
            <div
              role="alertdialog"
              aria-label={t("eval.confirmReplace")}
              className="flex flex-col gap-3 rounded-control border border-ai/30 bg-white p-4"
            >
              <p className="text-sm font-semibold text-ink">{t("eval.replaceQuestion")}</p>
              <div className="flex gap-2">
                <Button variant="ai" onClick={() => void createDraft()}>
                  {t("common.yes")}
                </Button>
                <Button autoFocus onClick={() => setAsking(false)}>
                  {t("common.no")}
                </Button>
              </div>
            </div>
          )}
          {error && <ErrorText>{error}</ErrorText>}
        </section>

        <Card className="flex flex-col divide-y divide-slate-200 !p-0">
          <h2 className="px-5 pb-3 pt-5 text-xl font-bold text-ink sm:px-6 sm:pt-6">
            {t("eval.evaluation")}
          </h2>
          {CRITERIA.map((c) => {
            const findable = findableQuotes(notes, evidence[c]);
            const isActive = active === c;
            return (
              <div
                key={c}
                role="group"
                aria-labelledby={`${c}-title`}
                className={`flex flex-col gap-3 border-l-4 px-5 py-4 sm:px-6 ${isActive ? "border-l-yellow-400 bg-yellow-50/60" : "border-l-transparent"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 id={`${c}-title`} className="text-lg font-bold text-ink">
                    {t(`criterion.${c}`)}
                  </h3>
                  {scores[c] !== "" && (
                    <Badge
                      tone={
                        Number(scores[c]) >= 4 ? "green" : Number(scores[c]) <= 2 ? "rose" : "amber"
                      }
                    >
                      {scores[c]} / 5
                    </Badge>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                  <Field
                    label={t("eval.score")}
                    htmlFor={`${c}-score`}
                    error={errors[`scores.${c}`]}
                  >
                    <select
                      id={`${c}-score`}
                      aria-invalid={!!errors[`scores.${c}`]}
                      aria-describedby={errors[`scores.${c}`] ? `${c}-score-error` : undefined}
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
                  <Field
                    label={t("eval.comment")}
                    htmlFor={`${c}-comment`}
                    error={errors[`comments.${c}`]}
                  >
                    <AutoTextarea
                      id={`${c}-comment`}
                      aria-invalid={!!errors[`comments.${c}`]}
                      aria-describedby={errors[`comments.${c}`] ? `${c}-comment-error` : undefined}
                      value={comments[c]}
                      maxLength={COMMENT_MAX}
                      onChange={(e) => setComments({ ...comments, [c]: e.target.value })}
                    />
                  </Field>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    disabled={findable.length === 0}
                    aria-pressed={isActive}
                    aria-label={t(isActive ? "eval.hideEvidenceFor" : "eval.showEvidenceFor", {
                      criterion: t(`criterion.${c}`),
                    })}
                    onClick={() => {
                      setActiveCheck(null);
                      setActive(isActive ? null : c);
                    }}
                  >
                    {isActive ? t("eval.hideEvidence") : t("eval.showEvidence")}
                  </Button>
                  {findable.length === 0 && (
                    <span className="text-sm text-slate-600">{t("eval.noEvidence")}</span>
                  )}
                </div>
              </div>
            );
          })}

          <div className="flex flex-col gap-4 px-5 py-5 sm:px-6 sm:pb-6">
            <h3 className="text-lg font-bold text-ink">{t("eval.overall")}</h3>
            <Field
              label={t("eval.strengths")}
              htmlFor="strengths"
              hint={t("eval.listHint")}
              error={errors.strengths}
            >
              <AutoTextarea
                id="strengths"
                aria-invalid={!!errors.strengths}
                aria-describedby={errors.strengths ? "strengths-error" : undefined}
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                className="min-h-24"
              />
            </Field>
            <Field
              label={t("eval.concerns")}
              htmlFor="concerns"
              hint={t("eval.listHint")}
              error={errors.concerns}
            >
              <AutoTextarea
                id="concerns"
                aria-invalid={!!errors.concerns}
                aria-describedby={errors.concerns ? "concerns-error" : undefined}
                value={concerns}
                onChange={(e) => setConcerns(e.target.value)}
                className="min-h-24"
              />
            </Field>
            <Field
              label={t("eval.recommendation")}
              htmlFor="recommendation"
              error={errors.recommendation}
            >
              <select
                id="recommendation"
                aria-invalid={!!errors.recommendation}
                aria-describedby={errors.recommendation ? "recommendation-error" : undefined}
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                className={inputClass}
              >
                <option value=""></option>
                {RECOMMENDATIONS.map((r) => (
                  <option key={r} value={r}>
                    {t(`rec.${r}`)}
                  </option>
                ))}
              </select>
            </Field>
            <p className="rounded-control bg-ai-soft px-3 py-2 text-sm font-medium text-ai">
              {t("eval.draftOnly")}
            </p>
            <Field label={t("eval.summary")} htmlFor="summary" error={errors.summary}>
              <AutoTextarea
                id="summary"
                aria-invalid={!!errors.summary}
                aria-describedby={errors.summary ? "summary-error" : undefined}
                value={summary}
                maxLength={SUMMARY_MAX}
                onChange={(e) => setSummary(e.target.value)}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-3 px-5 py-5 sm:px-6 sm:pb-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => void save()} disabled={saving}>
                {t("common.save")}
              </Button>
              {saving && (
                <p role="status" className="flex items-center gap-2 text-sm text-slate-600">
                  <SpinnerIcon className="size-5" />
                  {t("common.saving")}
                </p>
              )}
              {savedMessage && (
                <p role="status" className="text-sm font-semibold text-emerald-700">
                  {t("common.saved")}
                </p>
              )}
            </div>
            {saveError && <ErrorText>{saveError}</ErrorText>}
            {Object.keys(errors).length > 0 && <ErrorText>{t("eval.fixErrors")}</ErrorText>}
            {isSaved && (
              <div className="flex flex-wrap gap-2">
                <ConfirmDelete
                  label={t("eval.deleteSheet")}
                  message={t("common.deleteThis")}
                  onConfirm={deleteSheet}
                />
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h3 className="mb-3 text-lg font-bold text-ink">{t("eval.checkResults")}</h3>
          {!hasDraft ? (
            <p className="text-base text-slate-700">{t("eval.pressAiDraft")}</p>
          ) : checkResults.length === 0 ? (
            <p className="text-base text-slate-700">{t("eval.nothingToFlag")}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {checkResults.map((item, index) => (
                <li key={index} className="flex flex-col gap-1">
                  <div>
                    <Badge tone={kindTone[item.kind]}>{t(`check.${item.kind}`)}</Badge>
                  </div>
                  <p className="text-base text-ink">{item.sentence}</p>
                  <p className="text-sm text-slate-600">{item.reason}</p>
                  {findableQuotes(notes, [item.sentence]).length > 0 ? (
                    <div>
                      <button
                        type="button"
                        aria-pressed={activeCheck === index}
                        onClick={() => {
                          setActive(null);
                          setActiveCheck(activeCheck === index ? null : index);
                        }}
                        className={buttonClass(
                          "ghost",
                          `mt-1 rounded-full border px-4 text-sm ${
                            activeCheck === index
                              ? "border-orange-300 bg-orange-50 text-orange-900"
                              : "border-slate-300 text-slate-700"
                          }`,
                        )}
                      >
                        <EyeIcon className="size-4" />
                        {activeCheck === index ? t("eval.hideInNotes") : t("eval.showInNotes")}
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">{t("eval.notFoundInNotes")}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
