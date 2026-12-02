import { z } from "zod";

export const EMAIL_ERROR = "Enter a valid email address.";
export const PASSWORD_ERROR = "Password must be at least 8 characters.";
export const NAME_ERROR = "Enter your name.";

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email(EMAIL_ERROR)),
});

export const signupSchema = z.object({
  name: z.string().trim().min(1, NAME_ERROR),
  email: z.string().trim().pipe(z.email(EMAIL_ERROR)),
  password: z.string().min(8, PASSWORD_ERROR),
});

export type AuthField = "name" | "email" | "password";

// Fixed message for the field a Better Auth error points at (by its code or its message).
export function fieldForAuthError(error: {
  code?: string;
  message?: string;
  status?: number;
}): AuthField | null {
  const code = error.code ?? "";
  if (code === "INVALID_EMAIL") return "email";
  if (code === "INVALID_NAME") return "name";
  if (code.startsWith("PASSWORD_TOO")) return "password";
  if (error.status === 400 || error.status === 422) {
    const match = /body\.(name|email|password)/i.exec(error.message ?? "");
    if (match) return match[1].toLowerCase() as AuthField;
  }
  return null;
}

export const authFieldMessage: Record<AuthField, string> = {
  name: NAME_ERROR,
  email: EMAIL_ERROR,
  password: PASSWORD_ERROR,
};
