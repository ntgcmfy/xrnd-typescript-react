import { getApplicantWithInterviews, parseId, updateApplicantStatus } from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";
import { applicantStatusSchema, fieldErrors } from "@/lib/validation/applicant";

export async function GET(_request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(result);
}

// Body { status } only: changes the status of the user's own applicant.
export async function PATCH(request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  if (id === null) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = applicantStatusSchema.safeParse(body ?? {});
  // an unknown or someone else's applicant is 404 even when the body is invalid
  const own = await getApplicantWithInterviews(user.id, id);
  if (!own) return Response.json({ error: "Not found" }, { status: 404 });
  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const applicant = await updateApplicantStatus(user.id, id, parsed.data.status);
  if (!applicant) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(applicant);
}
