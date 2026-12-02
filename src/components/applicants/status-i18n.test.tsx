// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
import { ApplicantList } from "@/components/applicants/applicant-list";
import { StatusBadge } from "@/components/applicants/status-badge";
import { StatusSelect } from "@/components/applicants/status-select";
import { I18nProvider } from "@/lib/i18n/provider";

afterEach(cleanup);

const item = { id: 1, name: "Taro", position: "Dev", status: "offer" as const };

describe("status names and list texts in Japanese", () => {
  it("the list filter, search box, badge and pager use the Japanese dictionary", () => {
    render(
      <I18nProvider lang="ja">
        <ApplicantList initial={{ items: [item], page: 2, totalPages: 3, total: 25 }} hasAny />
      </I18nProvider>,
    );
    const filter = screen.getByLabelText("ステータス") as HTMLSelectElement;
    expect(Array.from(filter.options).map((o) => o.text)).toEqual([
      "すべて",
      "選考中",
      "内定",
      "不採用",
      "辞退",
    ]);
    expect(screen.getByPlaceholderText("名前で検索")).toBeTruthy();
    expect(screen.getAllByText("内定").length).toBeGreaterThan(1); // option + badge
    for (const name of ["最初", "前へ", "次へ", "最後"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
  });

  it("the status dropdown and badge on the detail screen are Japanese", () => {
    render(
      <I18nProvider lang="ja">
        <StatusSelect applicantId={1} status="withdrawn" />
        <StatusBadge status="rejected" />
      </I18nProvider>,
    );
    const select = screen.getByLabelText("ステータス") as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.text)).toEqual([
      "選考中",
      "内定",
      "不採用",
      "辞退",
    ]);
    expect(screen.getByText("不採用", { selector: "span" })).toBeTruthy();
  });

  it("the no-match message is Japanese", () => {
    render(
      <I18nProvider lang="ja">
        <ApplicantList initial={{ items: [], page: 1, totalPages: 1, total: 0 }} hasAny />
      </I18nProvider>,
    );
    expect(screen.getByText("該当する応募者がいません。")).toBeTruthy();
  });
});
