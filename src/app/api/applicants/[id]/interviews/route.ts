import { createInterview, getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/applicant";
import { interviewSchema } from "@/lib/validation/interview";

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/applicants/[id]/interviews">,
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const applicantId = parseId((await params).id);
  if (applicantId === null) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = interviewSchema.safeParse(body ?? {});
  // Ownership is checked first so another user's applicant is always 404
  if (!parsed.success) {
    if (!(await getApplicantWithInterviews(user.id, applicantId))) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const interview = await createInterview(user.id, applicantId, parsed.data);
  if (!interview) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(interview, { status: 201 });
}
