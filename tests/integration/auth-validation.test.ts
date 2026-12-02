import { afterAll, describe, expect, it } from "vitest";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const run = Date.now();
const email = `auth-${run}@example.com`;

const post = (path: string, body: unknown) =>
  auth.handler(
    new Request(`http://localhost:3000/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:3000" },
      body: JSON.stringify(body),
    }),
  );
const signUp = (body: Record<string, string>) => post("sign-up/email", body);

describe("Better Auth validation (server side)", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { startsWith: `auth-${run}` } } });
  });

  it("rejects a bad email on log-in", async () => {
    const res = await post("sign-in/email", { email: "abc", password: "password-1234" });
    expect([400, 422]).toContain(res.status);
  });

  it("rejects a bad email, a short password and an empty name on sign-up", async () => {
    for (const body of [
      { name: "A", email: "abc@example", password: "password-1234" },
      { name: "A", email: `auth-${run}-s@example.com`, password: "short" },
      { name: "", email: `auth-${run}-n@example.com`, password: "password-1234" },
    ]) {
      const res = await signUp(body);
      expect([400, 422]).toContain(res.status);
    }
    expect(await prisma.user.count({ where: { email: { startsWith: `auth-${run}-` } } })).toBe(0);
  });

  it("creates a user once and rejects a used email", async () => {
    const body = { name: "A", email, password: "password-1234" };
    expect((await signUp(body)).status).toBe(200);
    const again = await signUp(body);
    expect(again.status).toBeGreaterThanOrEqual(400);
    const { code } = await again.json();
    expect(code).toMatch(/^USER_ALREADY_EXISTS/);
    expect(await prisma.user.count({ where: { email } })).toBe(1);
  });
});
