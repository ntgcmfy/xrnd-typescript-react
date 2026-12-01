import { notFound } from "next/navigation";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getInterview, parseId } from "@/lib/applicants";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

// Minimal sheet screen: the notes box, AI draft and form come in Task 2.
export default async function EvaluationPage({ params }: PageProps<"/interviews/[id]/evaluation">) {
  const user = await requireUser();
  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) notFound();
  const { interview, applicant } = result;

  return (
    <>
      <PageHeader title="Evaluation sheet" />
      <Card>
        <p className="text-lg font-semibold text-ink">{applicant.name}</p>
        <p className="text-base text-slate-700">{applicant.position}</p>
        <p className="mt-2 text-base text-slate-700">
          {formatDate(interview.interviewDate)} / {interview.interviewer}
        </p>
        <LinkButton href={`/applicants/${applicant.id}`} className="mt-4">
          Back to applicant
        </LinkButton>
      </Card>
    </>
  );
}
