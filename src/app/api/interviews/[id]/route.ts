import { deleteInterview, getInterview, parseId, updateInterview } from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/applicant";
import { interviewSchema } from "@/lib/validation/interview";

export async function GET(_request: Request, { params }: RouteContext<"/api/interviews/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(result);
}

// Edits date, interviewer and notes. The saved evaluation sheet is not touched.
export async function PATCH(request: Request, { params }: RouteContext<"/api/interviews/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const own = id === null ? null : await getInterview(user.id, id);
  if (id === null || !own) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = interviewSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  const interview = await updateInterview(user.id, id, parsed.data);
  if (!interview) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(interview);
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/interviews/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const applicantId = id === null ? null : await deleteInterview(user.id, id);
  if (applicantId === null) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true, applicantId });
}
