import { notFound } from "next/navigation";
import { EvaluationSheet } from "@/components/evaluation/evaluation-sheet";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import type { Recommendation, SavedSheet } from "@/lib/evaluation";
import { getInterview, parseId } from "@/lib/applicants";
import { getEvaluation } from "@/lib/evaluations";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function EvaluationPage({ params }: PageProps<"/interviews/[id]/evaluation">) {
  const user = await requireUser();
  const { t } = await getT();
  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) notFound();
  const { interview, applicant } = result;
  const saved = await getEvaluation(interview.id);
  const initial = saved
    ? {
        scores: {
          communication: saved.communicationScore,
          skills: saved.skillsScore,
          problemSolving: saved.problemSolvingScore,
          motivation: saved.motivationScore,
        },
        comments: {
          communication: saved.communicationComment,
          skills: saved.skillsComment,
          problemSolving: saved.problemSolvingComment,
          motivation: saved.motivationComment,
        },
        strengths: saved.strengths ?? "",
        concerns: saved.concerns ?? "",
        recommendation: saved.recommendation as Recommendation,
        summary: saved.summary,
        evidence: saved.evidence as SavedSheet["evidence"],
        checkResults: saved.checkResults as SavedSheet["checkResults"],
      }
    : null;

  return (
    <>
      <PageHeader title={t("eval.title")} />
      <Card className="mb-6">
        <p className="text-lg font-semibold text-ink">{applicant.name}</p>
        <p className="text-base text-slate-700">{applicant.position}</p>
        <p className="mt-2 text-base text-slate-700">
          {formatDate(interview.interviewDate)} / {interview.interviewer}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href={`/interviews/${interview.id}/edit`}>
            {t("applicant.editNotes")}
          </LinkButton>
          <LinkButton href={`/applicants/${applicant.id}`}>{t("eval.backToApplicant")}</LinkButton>
        </div>
      </Card>
      <EvaluationSheet interviewId={interview.id} notes={interview.notes} initial={initial} />
    </>
  );
}
