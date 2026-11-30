import { createApplicant, listApplicants } from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";
import { applicantSchema, fieldErrors } from "@/lib/validation/applicant";

const UNAUTHORIZED = { error: "Please log in." };

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json(UNAUTHORIZED, { status: 401 });
  const items = await listApplicants(user.id);
  // Search and paging come in Task 5; for now everything is on page 1.
  return Response.json({ items, page: 1, totalPages: 1, total: items.length });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json(UNAUTHORIZED, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = applicantSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const applicant = await createApplicant(user.id, parsed.data);
  return Response.json(applicant, { status: 201 });
}
