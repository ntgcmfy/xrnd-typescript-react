"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/error-text";
import { Field, inputClass } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import {
  type AuthField,
  authFieldMessage,
  fieldForAuthError,
  loginSchema,
  signupSchema,
} from "@/lib/validation/auth";

type FieldErrors = Partial<Record<AuthField, string>>;

// 登録とログインの画面で共通に使うフォーム
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const schema = mode === "signup" ? signupSchema : loginSchema;

  function check(values: Record<string, string>): FieldErrors {
    const result = schema.safeParse(values);
    if (result.success) return {};
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0] as AuthField;
      errors[key] ??= issue.message;
    }
    return errors;
  }

  function validateField(form: HTMLFormElement, name: AuthField) {
    const data = new FormData(form);
    const errors = check({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
    setFieldErrors((current) => ({ ...current, [name]: errors[name] }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    const errors = check({ name, email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPending(true);
    const { error } =
      mode === "signup"
        ? await authClient.signUp.email({ name: name.trim(), email, password })
        : await authClient.signIn.email({ email, password });
    setPending(false);

    if (error) {
      const field = fieldForAuthError(error);
      if (field) {
        setFieldErrors({ [field]: authFieldMessage[field] });
      } else if (mode === "signup" && /exist/i.test(`${error.code} ${error.message}`)) {
        setFieldErrors({ email: "This email is already registered." });
      } else {
        setError(
          mode === "signup"
            ? "Could not sign up. Check your input."
            : "The email or password is wrong.",
        );
      }
      return;
    }
    router.push("/");
    router.refresh();
  }

  function props(name: AuthField) {
    return {
      onBlur: (e: React.FocusEvent<HTMLInputElement>) =>
        e.currentTarget.form && validateField(e.currentTarget.form, name),
      "aria-invalid": fieldErrors[name] ? true : undefined,
      "aria-describedby": fieldErrors[name] ? `${name}-error` : undefined,
    };
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {mode === "signup" && (
        <Field label="Name" htmlFor="name" error={fieldErrors.name}>
          <input id="name" name="name" className={inputClass} {...props("name")} />
        </Field>
      )}
      <Field label="Email" htmlFor="email" error={fieldErrors.email}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={inputClass}
          {...props("email")}
        />
      </Field>
      <Field
        label={mode === "signup" ? "Password (at least 8 characters)" : "Password"}
        htmlFor="password"
        error={fieldErrors.password}
      >
        <input
          id="password"
          name="password"
          type="password"
          className={inputClass}
          {...props("password")}
        />
      </Field>
      {error && <ErrorText>{error}</ErrorText>}
      <Button type="submit" variant="primary" disabled={pending} className="mt-2 w-full">
        {mode === "signup" ? "Sign up" : "Log in"}
      </Button>
      {mode === "signup" ? (
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center justify-center text-sm text-primary hover:underline"
        >
          I already have an account
        </Link>
      ) : (
        <Link
          href="/signup"
          className="inline-flex min-h-11 items-center justify-center text-sm text-primary hover:underline"
        >
          Create an account
        </Link>
      )}
    </form>
  );
}
