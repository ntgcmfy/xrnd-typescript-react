// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ApplicantList } from "./applicant-list";

afterEach(cleanup);

const item = { id: 1, name: "Taro", position: "Dev", status: "inProgress" as const };

describe("ApplicantList pager", () => {
  it("shows the real ellipsis between page numbers when there are more than 4 pages", () => {
    render(<ApplicantList initial={{ items: [item], page: 1, totalPages: 6, total: 46 }} hasAny />);
    expect(screen.getByText("\u2026")).toBeTruthy();
  });

  it("hides the pager with one page", () => {
    render(<ApplicantList initial={{ items: [item], page: 1, totalPages: 1, total: 1 }} hasAny />);
    expect(screen.queryByRole("navigation", { name: "Pages" })).toBeNull();
  });
});
