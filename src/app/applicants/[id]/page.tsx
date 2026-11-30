import Link from "next/link";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { STATUS_LABELS, type ApplicantStatus } from "@/lib/validation/applicant";

export default async function ApplicantDetailPage({ params }: PageProps<"/applicants/[id]">) {
  const user = await requireUser();
  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) notFound();
  const { applicant, interviews } = result;

  return (
    <>
      <PageHeader title={applicant.name} />
      <Card>
        <p className="text-sm text-slate-700">Position: {applicant.position}</p>
        <p className="mt-1 text-sm text-slate-700">
          Status: {STATUS_LABELS[applicant.status as ApplicantStatus] ?? applicant.status}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href="/">Back to list</LinkButton>
        </div>
      </Card>

      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Interviews</h2>
          <LinkButton href={`/applicants/${applicant.id}/interviews/new`} variant="primary">
            New interview
          </LinkButton>
        </div>
        {interviews.length === 0 ? (
          <Card>
            <p className="text-sm text-slate-600">No interviews yet.</p>
          </Card>
        ) : (
          <ul className="flex flex-col gap-3">
            {interviews.map((i) => (
              <li key={i.id}>
                <Link
                  href={`/interviews/${i.id}/evaluation`}
                  className="block rounded-card border border-slate-200 bg-white p-4 shadow-card hover:bg-slate-50"
                >
                  <p className="font-semibold text-slate-900">{formatDate(i.interviewDate)}</p>
                  <p className="text-sm text-slate-600">{i.interviewer}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {i.hasEvaluation ? "Evaluated" : "Not evaluated"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
