import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({ getCurrentUser: vi.fn() }));

import { GET } from "@/app/api/applicants/route";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const run = Date.now();
const userA = { id: `sr-a-${run}`, name: "A", email: `sr-a-${run}@example.com` };
const userB = { id: `sr-b-${run}`, name: "B", email: `sr-b-${run}@example.com` };

const list = async (qs: string) =>
  (await GET(new Request(`http://localhost/api/applicants${qs}`))).json();

describe("applicant search and paging", () => {
  beforeAll(async () => {
    for (const u of [userA, userB]) await prisma.user.create({ data: { ...u } });
    await prisma.applicant.createMany({
      data: Array.from({ length: 45 }, (_, i) => ({
        userId: userA.id,
        name: `Person ${String(i + 1).padStart(2, "0")}`,
        position: "Dev",
      })),
    });
    await prisma.applicant.create({
      data: { userId: userA.id, name: "Yamada Taro", position: "QA" },
    });
    await prisma.applicant.create({
      data: { userId: userB.id, name: "Yamada Hanako", position: "QA" },
    });
    vi.mocked(getCurrentUser).mockResolvedValue(userA);
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: [userA.id, userB.id] } } });
  });

  it("pages 8 at a time", async () => {
    const p1 = await list("");
    expect(p1).toMatchObject({ page: 1, totalPages: 6, total: 46 });
    expect(p1.items).toHaveLength(8);
    expect(p1.items[0].name).toBe("Yamada Taro");
    expect((await list("?page=6")).items).toHaveLength(6);
    expect((await list("?page=99")).page).toBe(6);
    expect((await list("?page=abc")).page).toBe(1);
  });

  it("searches partially, ignoring case, outer spaces and inner spaces", async () => {
    expect((await list("?q=PERSON%2007")).items.map((i: { name: string }) => i.name)).toEqual([
      "Person 07",
    ]);
    expect((await list("?q=%20%20yamada%20")).total).toBe(1);
    expect((await list("?q=person")).total).toBe(45);
  });

  it("filters by status; all and unknown values show every status", async () => {
    await prisma.applicant.updateMany({
      where: { userId: userA.id, name: { in: ["Person 01", "Person 02"] } },
      data: { status: "offer" },
    });
    await prisma.applicant.updateMany({
      where: { userId: userA.id, name: "Yamada Taro" },
      data: { status: "rejected" },
    });
    expect((await list("?status=inProgress")).total).toBe(43);
    expect((await list("?status=offer")).total).toBe(2);
    expect((await list("?status=rejected")).items.map((i: { name: string }) => i.name)).toEqual([
      "Yamada Taro",
    ]);
    expect((await list("?status=withdrawn")).total).toBe(0);
    expect((await list("?status=all")).total).toBe(46);
    expect((await list("?status=bogus")).total).toBe(46);
    expect((await list("?status=offer&q=person%2001")).total).toBe(1);
    expect((await list("?status=rejected&q=person")).total).toBe(0);
  });

  it("returns nothing when no name matches", async () => {
    expect(await list("?q=zzz")).toMatchObject({ items: [], total: 0, page: 1, totalPages: 1 });
  });

  it("never shows another user's applicants", async () => {
    expect((await list("?q=hanako")).total).toBe(0);
    vi.mocked(getCurrentUser).mockResolvedValue(userB);
    const res = await list("?q=yamada");
    expect(res.items.map((i: { name: string }) => i.name)).toEqual(["Yamada Hanako"]);
    expect((await list("")).total).toBe(1);
    vi.mocked(getCurrentUser).mockResolvedValue(userA);
  });
});
