import { getInterview, parseId } from "@/lib/applicants";
import { deleteEvaluation, getEvaluation, saveEvaluation } from "@/lib/evaluations";
import { getCurrentUser } from "@/lib/session";
import { evaluationFieldErrors, evaluationSchema } from "@/lib/validation/evaluation";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/interviews/[id]/evaluation">,
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  if (id === null || !(await getInterview(user.id, id))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json({ evaluation: await getEvaluation(id) });
}

export async function PUT(
  request: Request,
  { params }: RouteContext<"/api/interviews/[id]/evaluation">,
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  // Ownership is checked first so another user's interview is always 404
  if (id === null || !(await getInterview(user.id, id))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = evaluationSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ errors: evaluationFieldErrors(parsed.error) }, { status: 400 });
  }
  return Response.json(await saveEvaluation(id, parsed.data));
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/interviews/[id]/evaluation">,
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  if (id === null || !(await getInterview(user.id, id))) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  await deleteEvaluation(id);
  return new Response(null, { status: 204 });
}
