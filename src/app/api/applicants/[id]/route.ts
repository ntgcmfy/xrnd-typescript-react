import {
  deleteApplicant,
  getApplicantWithInterviews,
  parseId,
  updateApplicant,
  updateApplicantStatus,
} from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";
import { applicantSchema, applicantStatusSchema, fieldErrors } from "@/lib/validation/applicant";

export async function GET(_request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(result);
}

// Body { status } only changes the status; { name, position, status } edits the applicant.
export async function PATCH(request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  if (id === null) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const full = !!body && typeof body === "object" && ("name" in body || "position" in body);
  // an unknown or someone else's applicant is 404 even when the body is invalid
  const own = await getApplicantWithInterviews(user.id, id);
  if (!own) return Response.json({ error: "Not found" }, { status: 404 });

  if (full) {
    const parsed = applicantSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
    }
    const applicant = await updateApplicant(user.id, id, parsed.data);
    if (!applicant) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(applicant);
  }

  const parsed = applicantStatusSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const applicant = await updateApplicantStatus(user.id, id, parsed.data.status);
  if (!applicant) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(applicant);
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const deleted = id === null ? false : await deleteApplicant(user.id, id);
  if (!deleted) return Response.json({ error: "Not found" }, { status: 404 });
  return new Response(null, { status: 204 });
}
