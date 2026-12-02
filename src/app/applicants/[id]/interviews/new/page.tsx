import { notFound } from "next/navigation";
import { InterviewForm } from "@/components/applicants/interview-form";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { Card } from "@/components/ui/card";
import { Narrow } from "@/components/ui/narrow";
import { PageHeader } from "@/components/ui/page-header";
import { getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { todayInJapan } from "@/lib/format";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function NewInterviewPage({
  params,
}: PageProps<"/applicants/[id]/interviews/new">) {
  const user = await requireUser();
  const { t } = await getT();
  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) notFound();

  return (
    <>
      <PageHeader title={t("applicant.newInterview")} description={result.applicant.name} />
      <Narrow>
        <Card>
          <PersonalInfoNote />
          <InterviewForm applicantId={result.applicant.id} defaultDate={todayInJapan()} />
        </Card>
      </Narrow>
    </>
  );
}
