import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { APIConnectionTimeoutError, APIError } from "openai";

vi.mock("@/lib/session", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/lib/ai/client", () => ({
  isAiMock: vi.fn(() => true),
  getModel: vi.fn(() => "test-model"),
  getOpenAI: vi.fn(),
}));

import { GET as getEvaluation } from "@/app/api/interviews/[id]/evaluation/route";
import { POST as postDraft } from "@/app/api/interviews/[id]/evaluation/draft/route";
import { getModel, getOpenAI, isAiMock } from "@/lib/ai/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const run = Date.now();
const userA = { id: `ev-a-${run}`, name: "A", email: `ev-a-${run}@example.com` };
const userB = { id: `ev-b-${run}`, name: "B", email: `ev-b-${run}@example.com` };

const NOTES = `Interviewer: Please introduce yourself.
Applicant: I worked 3 years at a software company in sales. I handled about 30 accounts and reached 110% of my target in the last year.
Interviewer: Tell me about a difficult case.
Applicant: A client wanted to cancel. I visited twice, listened to their problem, and offered a cheaper plan. They stayed.
Interviewer: Why our company?
Applicant: I like your product. I'm not sure about the details of the market yet.
Seemed a bit nervous at the start.`;

const json = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const ctx = (id: string | number) => ({ params: Promise.resolve({ id: String(id) }) }) as never;
const as = (user: typeof userA | null) => vi.mocked(getCurrentUser).mockResolvedValue(user);

let interviewId = 0;
let emptyInterviewId = 0;

describe("evaluation API", () => {
  beforeAll(async () => {
    for (const u of [userA, userB]) await prisma.user.create({ data: { ...u } });
    const applicant = await prisma.applicant.create({
      data: { userId: userA.id, name: "Draft Test", position: "Sales representative" },
    });
    const make = (notes: string) =>
      prisma.interview.create({
        data: {
          applicantId: applicant.id,
          interviewDate: new Date("2026-03-01"),
          interviewer: "I",
          notes,
        },
      });
    interviewId = (await make(NOTES)).id;
    emptyInterviewId = (await make("   ")).id;
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  });
  beforeEach(() => {
    as(userA);
    vi.mocked(isAiMock).mockReturnValue(true);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("GET returns null when no sheet is saved, 401 / 404 otherwise", async () => {
    const res = await getEvaluation(new Request("http://x"), ctx(interviewId));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ evaluation: null });

    as(userB);
    expect((await getEvaluation(new Request("http://x"), ctx(interviewId))).status).toBe(404);
    as(null);
    expect((await getEvaluation(new Request("http://x"), ctx(interviewId))).status).toBe(401);
    as(userA);
    expect((await getEvaluation(new Request("http://x"), ctx("abc"))).status).toBe(404);
  });

  it("POST draft returns the mock sheet with quotes found in the notes", async () => {
    const res = await postDraft(json({ language: "en" }), ctx(interviewId));
    expect(res.status).toBe(200);
    const draft = await res.json();
    expect(Object.values(draft.scores)).toEqual([4, 4, 4, 3]);
    expect(draft.recommendation).toBe("advance");
    expect(draft.strengths).toBe("Concrete results\nCareful with clients");
    expect(draft.evidence.motivation).toHaveLength(2);
    for (const quote of Object.values(draft.evidence).flat() as string[]) {
      expect(NOTES).toContain(quote);
    }
    expect(draft.checkResults).toEqual([expect.objectContaining({ kind: "personality" })]);
  });

  it("POST draft returns 401, 404 and 400", async () => {
    as(null);
    expect((await postDraft(json({ language: "en" }), ctx(interviewId))).status).toBe(401);
    as(userB);
    expect((await postDraft(json({ language: "en" }), ctx(interviewId))).status).toBe(404);
    as(userA);
    expect((await postDraft(json({ language: "fr" }), ctx(interviewId))).status).toBe(400);
    const empty = await postDraft(json({ language: "en" }), ctx(emptyInterviewId));
    expect(empty.status).toBe(400);
    expect((await empty.json()).errors.notes).toBeTruthy();
  });

  describe("with the OpenAI client mocked", () => {
    function openAiReturns(parse: () => Promise<unknown>) {
      vi.mocked(isAiMock).mockReturnValue(false);
      vi.mocked(getOpenAI).mockReturnValue({ responses: { parse } } as never);
    }

    it("returns 504 on a timeout and 502 on other errors, with one fixed message", async () => {
      openAiReturns(() => Promise.reject(new APIConnectionTimeoutError()));
      const timeout = await postDraft(json({ language: "en" }), ctx(interviewId));
      expect(timeout.status).toBe(504);
      const message = (await timeout.json()).error;

      openAiReturns(() => Promise.reject(new APIError(500, undefined, "secret detail", undefined)));
      const failed = await postDraft(json({ language: "en" }), ctx(interviewId));
      expect(failed.status).toBe(502);
      expect((await failed.json()).error).toBe(message);
      expect(message).not.toContain("secret");

      vi.mocked(getModel).mockImplementationOnce(() => {
        throw new Error("OPENAI_MODEL is not set");
      });
      openAiReturns(() => Promise.resolve({}));
      expect((await postDraft(json({ language: "en" }), ctx(interviewId))).status).toBe(502);
    });

    it("returns 502 when the answer breaks a rule, and 200 for a valid answer", async () => {
      const valid = {
        criteria: {
          communication: { score: 3, comment: "ok", evidence: [] },
          skills: { score: 3, comment: "ok", evidence: [] },
          problemSolving: { score: 3, comment: "ok", evidence: [] },
          motivation: { score: 3, comment: "ok", evidence: [] },
        },
        strengths: [],
        concerns: [],
        recommendation: "hold",
        summary: "s",
        checks: [],
      };
      openAiReturns(() =>
        Promise.resolve({ output_parsed: { ...valid, recommendation: "maybe" } }),
      );
      expect((await postDraft(json({ language: "en" }), ctx(interviewId))).status).toBe(502);

      const parse = vi.fn(() => Promise.resolve({ output_parsed: valid }));
      openAiReturns(parse);
      const ok = await postDraft(json({ language: "en" }), ctx(interviewId));
      expect(ok.status).toBe(200);
      const [request, options] = parse.mock.calls[0] as unknown as [
        Record<string, unknown>,
        Record<string, unknown>,
      ];
      expect(request.store).toBe(false);
      expect(request.model).toBe("test-model");
      expect(options).toMatchObject({ timeout: 60_000, maxRetries: 0 });
    });
  });
});
