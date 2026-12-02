import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";

// ログインの土台（Better Auth）。メールアドレスとパスワードでログインする
// このファイルには import "server-only" を書かない（Better Auth の CLI が読めなくなるため）。
// CLI を使うときは、src/lib/prisma.ts の import "server-only" も一時的に外す。
// 環境変数: BETTER_AUTH_SECRET（秘密の文字列）、BETTER_AUTH_URL（アプリの URL）
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
  },
  // Better Auth accepts an empty name, so the name rule is added here (returns 400)
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!user.name || user.name.trim() === "") {
            throw new APIError("BAD_REQUEST", {
              message: "Name is required",
              code: "INVALID_NAME",
            });
          }
          return { data: { ...user, name: user.name.trim() } };
        },
      },
    },
  },
  // Server Actions からログインしたときに、Cookie を設定できるようにする（最後に置く）
  plugins: [nextCookies()],
});
