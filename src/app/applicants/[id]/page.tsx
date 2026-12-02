import { notFound } from "next/navigation";
import { ComparisonTable } from "@/components/evaluation/comparison-table";
import { DeleteApplicantButton } from "@/components/applicants/delete-applicant-button";
import { StatusSelect } from "@/components/applicants/status-select";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { Card, CardLink, cardSurface } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { formatDate } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function ApplicantDetailPage({ params }: PageProps<"/applicants/[id]">) {
  const user = await requireUser();
  const { t } = await getT();
  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) notFound();
  const { applicant, interviews, comparison } = result;

  return (
    <>
      <PageHeader title={applicant.name} />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-slate-700">
            {t("applicant.positionLine", { position: applicant.position })}
          </p>
          <StatusSelect applicantId={applicant.id} status={applicant.status} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <LinkButton href={`/applicants/${applicant.id}/edit`}>{t("common.edit")}</LinkButton>
          <LinkButton href="/">{t("applicant.back")}</LinkButton>
          <div className="ml-auto">
            <DeleteApplicantButton applicantId={applicant.id} />
          </div>
        </div>
      </Card>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink lg:text-2xl">{t("applicant.interviews")}</h2>
          <LinkButton href={`/applicants/${applicant.id}/interviews/new`} variant="primary">
            {t("applicant.newInterview")}
          </LinkButton>
        </div>
        {interviews.length === 0 ? (
          <EmptyState message={t("applicant.noInterviews")} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2 lg:gap-4">
            {interviews.map((i) => (
              <li
                key={i.id}
                className={`${cardSurface} flex flex-col gap-3 p-4 transition-shadow hover:shadow-card-hover sm:px-5 lg:p-5`}
              >
                <CardLink
                  href={`/interviews/${i.id}/evaluation`}
                  bare
                  className="flex items-center gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold text-ink">{formatDate(i.interviewDate)}</p>
                    <p className="truncate text-sm text-slate-600">{i.interviewer}</p>
                  </div>
                  <Badge tone={i.hasEvaluation ? "green" : "slate"}>
                    {i.hasEvaluation ? t("applicant.evaluated") : t("applicant.notEvaluated")}
                  </Badge>
                </CardLink>
                <div>
                  <LinkButton href={`/interviews/${i.id}/edit`}>
                    {t("applicant.editNotes")}
                  </LinkButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-ink lg:text-2xl">{t("applicant.comparison")}</h2>
        <ComparisonTable items={comparison} />
      </section>
    </>
  );
}
