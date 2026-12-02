import { notFound } from "next/navigation";
import { InterviewForm } from "@/components/applicants/interview-form";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { Card } from "@/components/ui/card";
import { Narrow } from "@/components/ui/narrow";
import { PageHeader } from "@/components/ui/page-header";
import { getInterview, parseId } from "@/lib/applicants";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function EditInterviewPage({ params }: PageProps<"/interviews/[id]/edit">) {
  const user = await requireUser();
  const { t } = await getT();
  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) notFound();
  const { interview, applicant } = result;
  const date = interview.interviewDate.toISOString().slice(0, 10);

  return (
    <>
      <PageHeader title={t("interview.edit")} description={applicant.name} />
      <Narrow>
        <Card>
          <PersonalInfoNote />
          <InterviewForm
            applicantId={applicant.id}
            defaultDate={date}
            initial={{
              id: interview.id,
              interviewDate: date,
              interviewer: interview.interviewer,
              notes: interview.notes,
            }}
          />
        </Card>
      </Narrow>
    </>
  );
}
