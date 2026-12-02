import { ApplicantList } from "@/components/applicants/applicant-list";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { LinkButton } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { listApplicants } from "@/lib/applicants";
import { requireUser } from "@/lib/session";

// Applicant list: all of the user's applicants, newest first (search and paging: Task 5)
export default async function Home() {
  const user = await requireUser();
  const { items, page, totalPages, total, hasAny } = await listApplicants(user.id);

  return (
    <>
      <PageHeader
        title="Applicants"
        actions={
          <LinkButton href="/applicants/new" variant="primary">
            New applicant
          </LinkButton>
        }
      />
      <PersonalInfoNote />
      <ApplicantList initial={{ items, page, totalPages, total }} hasAny={hasAny} />
    </>
  );
}
