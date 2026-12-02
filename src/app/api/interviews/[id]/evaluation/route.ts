import { getInterview, parseId } from "@/lib/applicants";
import { getEvaluation } from "@/lib/evaluations";
import { getCurrentUser } from "@/lib/session";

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
