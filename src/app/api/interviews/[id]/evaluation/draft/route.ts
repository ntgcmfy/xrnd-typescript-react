import { APIConnectionTimeoutError } from "openai";
import { getInterview, parseId } from "@/lib/applicants";
import { draftEvaluation } from "@/lib/ai/draft-evaluation";
import { getCurrentUser } from "@/lib/session";
import { fieldErrors } from "@/lib/validation/applicant";
import { draftRequestSchema } from "@/lib/validation/evaluation";

// One fixed message for every AI failure; the real error is only logged (never notes or AI output)
const DRAFT_ERROR = "Could not create the draft. Please try again.";

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/interviews/[id]/evaluation/draft">,
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Please log in." }, { status: 401 });

  const id = parseId((await params).id);
  const result = id === null ? null : await getInterview(user.id, id);
  if (!result) return Response.json({ error: "Not found" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const parsed = draftRequestSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return Response.json({ errors: fieldErrors(parsed.error) }, { status: 400 });
  }
  if (result.interview.notes.trim().length === 0) {
    return Response.json(
      { errors: { notes: "The notes are empty. Add notes before creating a draft." } },
      { status: 400 },
    );
  }

  try {
    const draft = await draftEvaluation({
      notes: result.interview.notes,
      position: result.applicant.position,
      language: parsed.data.language,
    });
    return Response.json(draft);
  } catch (error) {
    // Log only the type and message, with the interview id
    console.error("AI draft failed", {
      interviewId: id,
      type: error instanceof Error ? error.name : "unknown",
      message: error instanceof Error ? error.message : "",
    });
    const status = error instanceof APIConnectionTimeoutError ? 504 : 502;
    return Response.json({ error: DRAFT_ERROR }, { status });
  }
}
