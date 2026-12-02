import { ApplicantList } from "@/components/applicants/applicant-list";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { LinkButton } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { listApplicants } from "@/lib/applicants";
import { getT } from "@/lib/i18n/server";
import { requireUser } from "@/lib/session";

// Applicant list: the user's In progress applicants by default, newest first (search, status filter and paging: Task 5)
export default async function Home() {
  const user = await requireUser();
  const { t } = await getT();
  const { items, page, totalPages, total, hasAny } = await listApplicants(
    user.id,
    "",
    1,
    "inProgress",
  );

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title={t("home.title")}
        actions={
          <LinkButton href="/applicants/new" variant="primary">
            {t("home.new")}
          </LinkButton>
        }
      />
      <PersonalInfoNote />
      <ApplicantList initial={{ items, page, totalPages, total }} hasAny={hasAny} />
    </div>
  );
}
