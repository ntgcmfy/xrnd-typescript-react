import { ApplicantForm } from "@/components/applicants/applicant-form";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { Card } from "@/components/ui/card";
import { Narrow } from "@/components/ui/narrow";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/session";

export default async function NewApplicantPage() {
  await requireUser();
  return (
    <>
      <PageHeader title="New applicant" />
      <Narrow>
        <Card>
          <PersonalInfoNote />
          <ApplicantForm />
        </Card>
      </Narrow>
    </>
  );
}
