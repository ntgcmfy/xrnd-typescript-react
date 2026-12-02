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
    for (let i = 1; i <= 45; i++) {
      await prisma.applicant.create({
        data: { userId: userA.id, name: `Person ${String(i).padStart(2, "0")}`, position: "Dev" },
      });
    }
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

  it("pages 10 at a time", async () => {
    const p1 = await list("");
    expect(p1).toMatchObject({ page: 1, totalPages: 5, total: 46 });
    expect(p1.items).toHaveLength(10);
    expect(p1.items[0].name).toBe("Yamada Taro");
    expect((await list("?page=5")).items).toHaveLength(6);
    expect((await list("?page=99")).page).toBe(5);
    expect((await list("?page=abc")).page).toBe(1);
  });

  it("searches partially, ignoring case, outer spaces and inner spaces", async () => {
    expect((await list("?q=PERSON%2007")).items.map((i: { name: string }) => i.name)).toEqual([
      "Person 07",
    ]);
    expect((await list("?q=%20%20yamada%20")).total).toBe(1);
    expect((await list("?q=person")).total).toBe(45);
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
