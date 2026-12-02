import { ApplicantForm } from "@/components/applicants/applicant-form";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { Card } from "@/components/ui/card";
import { Narrow } from "@/components/ui/narrow";
import { PageHeader } from "@/components/ui/page-header";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

export default async function NewApplicantPage() {
  await requireUser();
  const { t } = await getT();
  return (
    <>
      <PageHeader title={t("home.new")} />
      <Narrow>
        <Card>
          <PersonalInfoNote />
          <ApplicantForm />
        </Card>
      </Narrow>
    </>
  );
}
