import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({ getCurrentUser: vi.fn() }));

import { GET as getApplicants, POST as postApplicant } from "@/app/api/applicants/route";
import { GET as getApplicant, PATCH as patchApplicant } from "@/app/api/applicants/[id]/route";
import { POST as postInterview } from "@/app/api/applicants/[id]/interviews/route";
import { GET as getInterview } from "@/app/api/interviews/[id]/route";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const run = Date.now();
const userA = { id: `it-a-${run}`, name: "A", email: `it-a-${run}@example.com` };
const userB = { id: `it-b-${run}`, name: "B", email: `it-b-${run}@example.com` };

const json = (body: unknown) =>
  new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
const ctx = (id: string | number) => ({ params: Promise.resolve({ id: String(id) }) }) as never;
const listReq = (qs = "") => new Request(`http://localhost/api/applicants${qs}`);
const as = (user: typeof userA | null) => vi.mocked(getCurrentUser).mockResolvedValue(user);

describe("applicants and interviews API", () => {
  beforeAll(async () => {
    for (const u of [userA, userB]) {
      await prisma.user.create({ data: { ...u } });
    }
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  });
  beforeEach(() => as(userA));

  it("returns 401 when logged out", async () => {
    as(null);
    expect((await getApplicants(listReq())).status).toBe(401);
    expect((await postApplicant(json({}))).status).toBe(401);
    expect((await getApplicant(new Request("http://x"), ctx(1))).status).toBe(401);
    expect((await postInterview(json({}), ctx(1))).status).toBe(401);
    expect((await getInterview(new Request("http://x"), ctx(1))).status).toBe(401);
  });

  it("creates and lists applicants, newest first, own only", async () => {
    const first = await postApplicant(json({ name: " First ", position: "Dev" }));
    expect(first.status).toBe(201);
    const created = await first.json();
    expect(created).toMatchObject({ name: "First", position: "Dev", status: "inProgress" });
    await postApplicant(json({ name: "Second", position: "QA", status: "offer" }));

    const list = await (await getApplicants(listReq())).json();
    expect(list.items.map((i: { name: string }) => i.name)).toEqual(["Second", "First"]);
    expect(list.total).toBe(2);

    as(userB);
    expect((await (await getApplicants(listReq())).json()).items).toEqual([]);
    expect((await getApplicant(new Request("http://x"), ctx(created.id))).status).toBe(404);
  });

  it("rejects invalid applicants with field errors", async () => {
    const res = await postApplicant(json({ name: "   ", position: "a".repeat(51) }));
    expect(res.status).toBe(400);
    const { errors } = await res.json();
    expect(Object.keys(errors)).toEqual(["name", "position"]);
  });

  it("creates interviews, lists newest date first, hides them from others", async () => {
    const applicant = await (await postApplicant(json({ name: "Iv", position: "PM" }))).json();
    const old = await postInterview(
      json({ interviewDate: "2026-01-05", interviewer: "S", notes: "old" }),
      ctx(applicant.id),
    );
    expect(old.status).toBe(201);
    const recent = await (
      await postInterview(
        json({ interviewDate: "2026-03-01", interviewer: "T", notes: "new" }),
        ctx(applicant.id),
      )
    ).json();

    const detail = await (await getApplicant(new Request("http://x"), ctx(applicant.id))).json();
    expect(detail.applicant.name).toBe("Iv");
    expect(detail.interviews.map((i: { interviewer: string }) => i.interviewer)).toEqual([
      "T",
      "S",
    ]);
    expect(detail.interviews[0].hasEvaluation).toBe(false);

    const one = await (await getInterview(new Request("http://x"), ctx(recent.id))).json();
    expect(one.interview.notes).toBe("new");
    expect(one.applicant).toMatchObject({ name: "Iv", position: "PM" });

    as(userB);
    expect((await getInterview(new Request("http://x"), ctx(recent.id))).status).toBe(404);
    expect(
      (
        await postInterview(
          json({ interviewDate: "2026-03-01", interviewer: "X", notes: "n" }),
          ctx(applicant.id),
        )
      ).status,
    ).toBe(404);
  });

  it("rejects invalid interviews", async () => {
    const applicant = await (await postApplicant(json({ name: "Val", position: "PM" }))).json();
    const empty = await postInterview(
      json({ interviewDate: "", interviewer: "", notes: "" }),
      ctx(applicant.id),
    );
    expect(empty.status).toBe(400);
    expect(Object.keys((await empty.json()).errors)).toEqual([
      "interviewDate",
      "interviewer",
      "notes",
    ]);
    const long = await postInterview(
      json({ interviewDate: "2026-03-01", interviewer: "S", notes: "a".repeat(10001) }),
      ctx(applicant.id),
    );
    expect(long.status).toBe(400);
    const detail = await (await getApplicant(new Request("http://x"), ctx(applicant.id))).json();
    expect(detail.interviews).toEqual([]);
  });

  it("returns 404, not 400, for an invalid interview on someone else's applicant", async () => {
    const applicant = await (await postApplicant(json({ name: "Own", position: "PM" }))).json();
    as(userB);
    const res = await postInterview(
      json({ interviewDate: "", interviewer: "", notes: "" }),
      ctx(applicant.id),
    );
    expect(res.status).toBe(404);
  });

  it("changes the status with PATCH", async () => {
    const created = await (await postApplicant(json({ name: "St", position: "PM" }))).json();
    const patch = (body: unknown) =>
      new Request("http://localhost/api", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

    const ok = await patchApplicant(patch({ status: "offer" }), ctx(created.id));
    expect(ok.status).toBe(200);
    expect((await ok.json()).status).toBe("offer");
    const detail = await (await getApplicant(new Request("http://x"), ctx(created.id))).json();
    expect(detail.applicant.status).toBe("offer");

    const bad = await patchApplicant(patch({ status: "hired" }), ctx(created.id));
    expect(bad.status).toBe(400);
    expect(Object.keys((await bad.json()).errors)).toEqual(["status"]);

    as(userB);
    expect((await patchApplicant(patch({ status: "rejected" }), ctx(created.id))).status).toBe(404);
    expect((await patchApplicant(patch({ status: "bad" }), ctx(created.id))).status).toBe(404);
    expect((await patchApplicant(patch({ status: "offer" }), ctx("abc"))).status).toBe(404);

    as(null);
    expect((await patchApplicant(patch({ status: "offer" }), ctx(created.id))).status).toBe(401);

    as(userA);
    const after = await (await getApplicant(new Request("http://x"), ctx(created.id))).json();
    expect(after.applicant.status).toBe("offer");
  });

  it("returns 404 for a bad id", async () => {
    expect((await getApplicant(new Request("http://x"), ctx("abc"))).status).toBe(404);
    expect((await getInterview(new Request("http://x"), ctx(999999999))).status).toBe(404);
  });
});
