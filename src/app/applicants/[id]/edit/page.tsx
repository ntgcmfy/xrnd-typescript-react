import { notFound } from "next/navigation";
import { ApplicantForm } from "@/components/applicants/applicant-form";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { Card } from "@/components/ui/card";
import { Narrow } from "@/components/ui/narrow";
import { PageHeader } from "@/components/ui/page-header";
import { getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function EditApplicantPage({ params }: PageProps<"/applicants/[id]/edit">) {
  const user = await requireUser();
  const { t } = await getT();
  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) notFound();
  const { applicant } = result;

  return (
    <>
      <PageHeader title={t("applicant.edit")} />
      <Narrow>
        <Card>
          <PersonalInfoNote />
          <ApplicantForm
            initial={{
              id: applicant.id,
              name: applicant.name,
              position: applicant.position,
              status: applicant.status,
            }}
          />
        </Card>
      </Narrow>
    </>
  );
}
