// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageToggle } from "@/components/language-toggle";
import { EvaluationSheet } from "@/components/evaluation/evaluation-sheet";
import { en, ja, translate, translateMessage } from "@/lib/i18n/dictionary";
import { parseLang } from "@/lib/i18n/config";
import { I18nProvider } from "@/lib/i18n/provider";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.cookie = "lang=; path=/; max-age=0";
});

describe("dictionary", () => {
  it("ja and en have the same keys, and no value is empty", () => {
    expect(Object.keys(ja).sort()).toEqual(Object.keys(en).sort());
    for (const value of [...Object.values(en), ...Object.values(ja)]) {
      expect(value.trim()).not.toBe("");
    }
  });

  it("uses the same placeholders in both languages", () => {
    const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(names(ja[key])).toEqual(names(en[key]));
    }
  });

  it("fills placeholders", () => {
    expect(translate("en", "app.hello", { name: "Aki" })).toBe("Hello, Aki");
  });

  it("translates fixed messages into Japanese and leaves unknown ones", () => {
    expect(translateMessage("ja", "Name is required.")).toBe("名前は必須です。");
    expect(translateMessage("en", "Name is required.")).toBe("Name is required.");
    expect(translateMessage("ja", "something else")).toBe("something else");
  });

  it("defaults to Japanese", () => {
    expect(parseLang(undefined)).toBe("ja");
    expect(parseLang("fr")).toBe("ja");
    expect(parseLang("en")).toBe("en");
  });
});

describe("LanguageToggle", () => {
  it("shows EN on Japanese screens and 日本語 on English screens; switching saves a cookie", () => {
    const onChange = vi.fn();
    render(
      <I18nProvider lang="ja" onChange={onChange}>
        <LanguageToggle />
      </I18nProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    expect(document.cookie).toContain("lang=en");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button").textContent).toBe("日本語");

    fireEvent.click(screen.getByRole("button"));
    expect(document.cookie).toContain("lang=ja");
    expect(screen.getByRole("button").textContent).toBe("EN");
  });
});

describe("EvaluationSheet draft request", () => {
  const emptyDraft = {
    scores: { communication: null, skills: null, problemSolving: null, motivation: null },
    comments: { communication: "", skills: "", problemSolving: "", motivation: "" },
    strengths: "",
    concerns: "",
    recommendation: "hold",
    summary: "",
    evidence: { communication: [], skills: [], problemSolving: [], motivation: [] },
    checkResults: [],
  };

  async function pressAiDraft(lang: "ja" | "en", label: string) {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, status: 200, json: async () => emptyDraft });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <I18nProvider lang={lang}>
        <EvaluationSheet interviewId={1} notes="some notes" initial={null} />
      </I18nProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: label }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    return JSON.parse(fetchMock.mock.calls[0][1].body);
  }

  it("sends language ja when Japanese is selected", async () => {
    expect(await pressAiDraft("ja", "AI下書き")).toEqual({ language: "ja" });
  });

  it("sends language en when English is selected", async () => {
    expect(await pressAiDraft("en", "AI draft")).toEqual({ language: "en" });
  });
});
