import Link from "next/link";
import { PersonalInfoNote } from "@/components/applicants/personal-info-note";
import { LinkButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { listApplicants } from "@/lib/applicants";
import { requireUser } from "@/lib/session";
import { STATUS_LABELS, type ApplicantStatus } from "@/lib/validation/applicant";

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
        <Card>
          <p className="text-sm text-slate-600">No applicants yet. Create the first one.</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {applicants.map((a) => (
            <li key={a.id}>
              <Link
                href={`/applicants/${a.id}`}
                className="block rounded-card border border-slate-200 bg-white p-4 shadow-card hover:bg-slate-50"
              >
                <p className="font-semibold text-slate-900">{a.name}</p>
                <p className="text-sm text-slate-600">{a.position}</p>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {STATUS_LABELS[a.status as ApplicantStatus] ?? a.status}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
