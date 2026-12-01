import { getApplicantWithInterviews, parseId } from "@/lib/applicants";
import { getCurrentUser } from "@/lib/session";

export async function GET(_request: Request, { params }: RouteContext<"/api/applicants/[id]">) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const result = id === null ? null : await getApplicantWithInterviews(user.id, id);
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(result);
}
