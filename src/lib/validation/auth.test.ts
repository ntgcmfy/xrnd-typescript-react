import { describe, expect, it } from "vitest";
import {
  fieldForAuthError,
  loginSchema,
  messageForAuthError,
  signupSchema,
} from "@/lib/validation/auth";

describe("auth validation", () => {
  it.each(["abc", "abc@example", "a b@example.com", "@example.com"])("rejects %s", (email) => {
    const result = loginSchema.safeParse({ email });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Enter a valid email address.");
  });

  it("accepts a normal email", () => {
    expect(loginSchema.safeParse({ email: "name@example.com" }).success).toBe(true);
  });

  it("checks name and password on sign-up", () => {
    const result = signupSchema.safeParse({
      name: "  ",
      email: "a@example.com",
      password: "short",
    });
    const messages = Object.fromEntries(result.error!.issues.map((i) => [i.path[0], i.message]));
    expect(messages.name).toBeTruthy();
    expect(messages.password).toBe("Password must be at least 8 characters.");
  });

  it("rejects empty fields", () => {
    const login = loginSchema.safeParse({ email: "" });
    expect(login.error?.issues[0].message).toBe("Enter a valid email address.");
    const signup = signupSchema.safeParse({ name: "", email: "", password: "" });
    const messages = Object.fromEntries(signup.error!.issues.map((i) => [i.path[0], i.message]));
    expect(messages.email).toBe("Enter a valid email address.");
    expect(messages.password).toBe("Password must be at least 8 characters.");
    expect(messages.name).toBeTruthy();
  });

  it("maps a used email by its code", () => {
    for (const code of ["USER_ALREADY_EXISTS", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"]) {
      expect(messageForAuthError({ code, status: 422 })).toEqual({
        field: "email",
        message: "This email is already registered.",
      });
    }
    expect(messageForAuthError({ code: "SOMETHING", message: "does not exist" })).toBeNull();
  });

  it("maps Better Auth errors to fields without mistaking a wrong password", () => {
    expect(fieldForAuthError({ code: "INVALID_EMAIL", status: 400 })).toBe("email");
    expect(fieldForAuthError({ code: "PASSWORD_TOO_SHORT", status: 400 })).toBe("password");
    expect(
      fieldForAuthError({ code: "VALIDATION_ERROR", status: 400, message: "[body.name] x" }),
    ).toBe("name");
    expect(fieldForAuthError({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBeNull();
  });
});
