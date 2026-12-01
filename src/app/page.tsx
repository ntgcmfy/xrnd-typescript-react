import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { LinkButton } from "@/components/ui/button";
import { StatusBadge } from "@/components/applicants/status-badge";
import { CardLink } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { listApplicants } from "@/lib/applicants";
import { requireUser } from "@/lib/session";

// Applicant list: all of the user's applicants, newest first (search and paging: Task 5)
export default async function Home() {
  const user = await requireUser();
  const applicants = await listApplicants(user.id);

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
      {applicants.length === 0 ? (
        <EmptyState message="No applicants yet. Create the first one.">
          <LinkButton href="/applicants/new" variant="primary">
            New applicant
          </LinkButton>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:gap-4">
          {applicants.map((a) => (
            <li key={a.id}>
              <CardLink href={`/applicants/${a.id}`} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-semibold text-ink">{a.name}</p>
                  <p className="truncate text-sm text-slate-600">{a.position}</p>
                </div>
                <StatusBadge status={a.status} />
              </CardLink>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
