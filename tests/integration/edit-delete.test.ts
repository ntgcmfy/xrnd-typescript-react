import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({ getCurrentUser: vi.fn() }));

import {
  DELETE as deleteApplicant,
  PATCH as patchApplicant,
} from "@/app/api/applicants/[id]/route";
import {
  DELETE as deleteInterview,
  PATCH as patchInterview,
} from "@/app/api/interviews/[id]/route";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const run = Date.now();
const userA = { id: `ed-a-${run}`, name: "A", email: `ed-a-${run}@example.com` };
const userB = { id: `ed-b-${run}`, name: "B", email: `ed-b-${run}@example.com` };

const req = (method: string, body?: unknown) =>
  new Request("http://localhost/api", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = (id: string | number) => ({ params: Promise.resolve({ id: String(id) }) }) as never;
const as = (user: typeof userA | null) => vi.mocked(getCurrentUser).mockResolvedValue(user);

async function seed() {
  const applicant = await prisma.applicant.create({
    data: { userId: userA.id, name: "Old", position: "Dev" },
  });
  const interview = await prisma.interview.create({
    data: {
      applicantId: applicant.id,
      interviewDate: new Date("2026-01-05"),
      interviewer: "S",
      notes: "old notes",
    },
  });
  await prisma.evaluation.create({
    data: {
      interviewId: interview.id,
      communicationScore: 3,
      communicationComment: "c",
      skillsScore: 3,
      skillsComment: "c",
      problemSolvingScore: 3,
      problemSolvingComment: "c",
      motivationScore: 3,
      motivationComment: "c",
      recommendation: "hold",
      summary: "s",
      evidence: "{}",
      checkResults: "[]",
    },
  });
  return { applicant, interview };
}

describe("edit and delete applicants and interviews", () => {
  beforeAll(async () => {
    for (const u of [userA, userB]) await prisma.user.create({ data: { ...u } });
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  });
  beforeEach(() => as(userA));

  it("edits an applicant (trimmed) and keeps the status-only PATCH working", async () => {
    const { applicant } = await seed();
    const res = await patchApplicant(
      req("PATCH", { name: " New ", position: "QA", status: "offer" }),
      ctx(applicant.id),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ name: "New", position: "QA", status: "offer" });
    const only = await patchApplicant(req("PATCH", { status: "rejected" }), ctx(applicant.id));
    expect((await only.json()).name).toBe("New");
  });

  it("rejects an invalid applicant edit with 400", async () => {
    const { applicant } = await seed();
    const res = await patchApplicant(
      req("PATCH", { name: "  ", position: "a".repeat(51), status: "offer" }),
      ctx(applicant.id),
    );
    expect(res.status).toBe(400);
    expect(Object.keys((await res.json()).errors)).toEqual(["name", "position"]);
    expect((await prisma.applicant.findUnique({ where: { id: applicant.id } }))?.name).toBe("Old");
  });

  it("edits an interview and leaves its sheet alone", async () => {
    const { interview } = await seed();
    const res = await patchInterview(
      req("PATCH", { interviewDate: "2026-02-01", interviewer: " T ", notes: " new notes " }),
      ctx(interview.id),
    );
    expect(res.status).toBe(200);
    const saved = await prisma.interview.findUnique({
      where: { id: interview.id },
      include: { evaluation: true },
    });
    expect(saved).toMatchObject({ interviewer: "T", notes: "new notes" });
    expect(saved?.interviewDate.toISOString().slice(0, 10)).toBe("2026-02-01");
    expect(saved?.evaluation?.summary).toBe("s");

    const bad = await patchInterview(
      req("PATCH", { interviewDate: "", interviewer: "", notes: "" }),
      ctx(interview.id),
    );
    expect(bad.status).toBe(400);
    expect(Object.keys((await bad.json()).errors)).toEqual([
      "interviewDate",
      "interviewer",
      "notes",
    ]);
  });

  it("deletes an interview with its sheet", async () => {
    const { applicant, interview } = await seed();
    const res = await deleteInterview(req("DELETE"), ctx(interview.id));
    expect(res.status).toBe(200);
    expect((await res.json()).applicantId).toBe(applicant.id);
    expect(await prisma.interview.count({ where: { id: interview.id } })).toBe(0);
    expect(await prisma.evaluation.count({ where: { interviewId: interview.id } })).toBe(0);
    expect(await prisma.applicant.count({ where: { id: applicant.id } })).toBe(1);
  });

  it("deletes an applicant with its interviews and sheets", async () => {
    const { applicant, interview } = await seed();
    const res = await deleteApplicant(req("DELETE"), ctx(applicant.id));
    expect(res.status).toBe(200);
    expect(await prisma.applicant.count({ where: { id: applicant.id } })).toBe(0);
    expect(await prisma.interview.count({ where: { id: interview.id } })).toBe(0);
    expect(await prisma.evaluation.count({ where: { interviewId: interview.id } })).toBe(0);
  });

  it("returns 401 logged out, 404 for other users and missing items", async () => {
    const { applicant, interview } = await seed();
    const valid = { name: "X", position: "Y", status: "offer" };
    const validIv = { interviewDate: "2026-02-01", interviewer: "T", notes: "n" };

    as(null);
    expect((await patchApplicant(req("PATCH", valid), ctx(applicant.id))).status).toBe(401);
    expect((await deleteApplicant(req("DELETE"), ctx(applicant.id))).status).toBe(401);
    expect((await patchInterview(req("PATCH", validIv), ctx(interview.id))).status).toBe(401);
    expect((await deleteInterview(req("DELETE"), ctx(interview.id))).status).toBe(401);

    as(userB);
    expect((await patchApplicant(req("PATCH", valid), ctx(applicant.id))).status).toBe(404);
    expect((await patchApplicant(req("PATCH", {}), ctx(applicant.id))).status).toBe(404);
    expect((await deleteApplicant(req("DELETE"), ctx(applicant.id))).status).toBe(404);
    expect((await patchInterview(req("PATCH", validIv), ctx(interview.id))).status).toBe(404);
    expect((await patchInterview(req("PATCH", {}), ctx(interview.id))).status).toBe(404);
    expect((await deleteInterview(req("DELETE"), ctx(interview.id))).status).toBe(404);
    expect((await deleteApplicant(req("DELETE"), ctx("abc"))).status).toBe(404);
    expect((await deleteInterview(req("DELETE"), ctx(999999999))).status).toBe(404);

    expect(await prisma.applicant.count({ where: { id: applicant.id } })).toBe(1);
    expect(await prisma.interview.count({ where: { id: interview.id } })).toBe(1);
  });
});
