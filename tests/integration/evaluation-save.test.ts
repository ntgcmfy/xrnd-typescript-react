import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({ getCurrentUser: vi.fn() }));

import { GET as getApplicant } from "@/app/api/applicants/[id]/route";
import {
  DELETE as deleteSheet,
  GET as getSheet,
  PUT as putSheet,
} from "@/app/api/interviews/[id]/evaluation/route";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const run = Date.now();
const userA = { id: `sv-a-${run}`, name: "A", email: `sv-a-${run}@example.com` };
const userB = { id: `sv-b-${run}`, name: "B", email: `sv-b-${run}@example.com` };

const sheet = (over: Record<string, unknown> = {}) => ({
  scores: { communication: 4, skills: 3, problemSolving: 5, motivation: 2 },
  comments: { communication: "c1", skills: "c2", problemSolving: "c3", motivation: "c4" },
  strengths: "Good\nGreat",
  concerns: "",
  recommendation: "advance",
  summary: "Solid candidate.",
  evidence: { communication: ["quote"], skills: [], problemSolving: [], motivation: [] },
  checkResults: [{ kind: "personality", sentence: "Seemed nervous", reason: "Impression" }],
  ...over,
});
const req = (method: string, body?: unknown) =>
  new Request("http://localhost/api", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = (id: string | number) => ({ params: Promise.resolve({ id: String(id) }) }) as never;
const as = (user: typeof userA | null) => vi.mocked(getCurrentUser).mockResolvedValue(user);

let applicantId = 0;
const interviews: number[] = [];

describe("save, replace, delete and compare evaluations", () => {
  beforeAll(async () => {
    for (const u of [userA, userB]) await prisma.user.create({ data: { ...u } });
    const applicant = await prisma.applicant.create({
      data: { userId: userA.id, name: "Cmp", position: "Dev" },
    });
    applicantId = applicant.id;
    // dates: newest created first on purpose, to check the ordering
    for (const date of ["2026-03-10", "2026-03-01", "2026-03-20"]) {
      const i = await prisma.interview.create({
        data: { applicantId, interviewDate: new Date(date), interviewer: date, notes: "notes" },
      });
      interviews.push(i.id);
    }
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  });
  beforeEach(() => as(userA));

  it("rejects missing or too long values with field errors and saves nothing", async () => {
    const res = await putSheet(
      req(
        "PUT",
        sheet({
          scores: { communication: null, skills: 3, problemSolving: 5, motivation: 2 },
          summary: "a".repeat(121),
          strengths: "1\n2\n3\n4\n5\n6",
          recommendation: "",
        }),
      ),
      ctx(interviews[0]),
    );
    expect(res.status).toBe(400);
    const { errors } = await res.json();
    expect(Object.keys(errors).sort()).toEqual([
      "recommendation",
      "scores.communication",
      "strengths",
      "summary",
    ]);
    expect(await prisma.evaluation.count({ where: { interviewId: interviews[0] } })).toBe(0);
  });

  it("saves, restores evidence and check results, and replaces (one per interview)", async () => {
    const res = await putSheet(req("PUT", sheet()), ctx(interviews[0]));
    expect(res.status).toBe(200);

    const read = await (await getSheet(req("GET"), ctx(interviews[0]))).json();
    expect(read.evaluation.communicationScore).toBe(4);
    expect(read.evaluation.evidence.communication).toEqual(["quote"]);
    expect(read.evaluation.checkResults).toHaveLength(1);

    const again = await putSheet(
      req("PUT", sheet({ summary: "Replaced.", recommendation: "reject" })),
      ctx(interviews[0]),
    );
    expect(again.status).toBe(200);
    expect(await prisma.evaluation.count({ where: { interviewId: interviews[0] } })).toBe(1);
    const row = await prisma.evaluation.findUniqueOrThrow({
      where: { interviewId: interviews[0] },
    });
    expect(row.summary).toBe("Replaced.");
  });

  it("shows hasEvaluation and a comparison oldest first", async () => {
    let body = await (await getApplicant(req("GET"), ctx(applicantId))).json();
    expect(body.comparison).toHaveLength(1);
    expect(body.interviews.filter((i: { hasEvaluation: boolean }) => i.hasEvaluation)).toHaveLength(
      1,
    );

    await putSheet(req("PUT", sheet({ summary: "Third" })), ctx(interviews[2]));
    await putSheet(req("PUT", sheet({ summary: "Second" })), ctx(interviews[1]));
    body = await (await getApplicant(req("GET"), ctx(applicantId))).json();
    expect(body.comparison.map((c: { interviewer: string }) => c.interviewer)).toEqual([
      "2026-03-01",
      "2026-03-10",
      "2026-03-20",
    ]);
    expect(body.comparison[0]).toMatchObject({
      interviewId: interviews[1],
      scores: { communication: 4, skills: 3, problemSolving: 5, motivation: 2 },
      recommendation: "advance",
      summary: "Second",
    });
  });

  it("hides other users' sheets: 404 for read, save and delete; 401 when logged out", async () => {
    as(userB);
    expect((await getSheet(req("GET"), ctx(interviews[0]))).status).toBe(404);
    expect((await putSheet(req("PUT", sheet()), ctx(interviews[0]))).status).toBe(404);
    expect((await putSheet(req("PUT", {}), ctx(interviews[0]))).status).toBe(404);
    expect((await deleteSheet(req("DELETE"), ctx(interviews[0]))).status).toBe(404);
    expect(await prisma.evaluation.count({ where: { interviewId: interviews[0] } })).toBe(1);

    as(null);
    expect((await putSheet(req("PUT", sheet()), ctx(interviews[0]))).status).toBe(401);
    expect((await deleteSheet(req("DELETE"), ctx(interviews[0]))).status).toBe(401);
  });

  it("deletes only the sheet (204)", async () => {
    const res = await deleteSheet(req("DELETE"), ctx(interviews[0]));
    expect(res.status).toBe(204);
    expect(await prisma.evaluation.count({ where: { interviewId: interviews[0] } })).toBe(0);
    expect(await prisma.interview.count({ where: { id: interviews[0] } })).toBe(1);
    expect((await deleteSheet(req("DELETE"), ctx("abc"))).status).toBe(404);
  });
});
