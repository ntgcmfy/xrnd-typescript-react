import { notFound } from "next/navigation";
import { EvaluationSheet } from "@/components/evaluation/evaluation-sheet";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getInterview, parseId } from "@/lib/applicants";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export default async function EvaluationPage({ params }: PageProps<"/interviews/[id]/evaluation">) {
  const user = await requireUser();
  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) notFound();
  const { interview, applicant } = result;

  return (
    <>
      <PageHeader title="Evaluation sheet" />
      <Card className="mb-6">
        <p className="text-lg font-semibold text-ink">{applicant.name}</p>
        <p className="text-base text-slate-700">{applicant.position}</p>
        <p className="mt-2 text-base text-slate-700">
          {formatDate(interview.interviewDate)} / {interview.interviewer}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href={`/interviews/${interview.id}/edit`}>Edit notes</LinkButton>
          <LinkButton href={`/applicants/${applicant.id}`}>Back to applicant</LinkButton>
        </div>
      </Card>
      <EvaluationSheet interviewId={interview.id} notes={interview.notes} />
    </>
  );
}
