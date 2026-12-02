import { createApplicant, listApplicants, parseStatusFilter } from "@/lib/applicants";
import { parsePage } from "@/lib/paging";
import { getCurrentUser } from "@/lib/session";
import { applicantSchema, fieldErrors } from "@/lib/validation/applicant";

const UNAUTHORIZED = { error: "Please log in." };

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json(UNAUTHORIZED, { status: 401 });
  const params = new URL(request.url).searchParams;
  const { items, page, totalPages, total } = await listApplicants(
    user.id,
    params.get("q") ?? "",
    parsePage(params.get("page")),
    parseStatusFilter(params.get("status")),
  );
  return Response.json({ items, page, totalPages, total });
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
