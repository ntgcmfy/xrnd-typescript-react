// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import { StatusSelect } from "./status-select";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  refresh.mockClear();
});

const select = () => screen.getByLabelText("Status") as HTMLSelectElement;

describe("StatusSelect", () => {
  it("shows the four statuses with the current one selected", () => {
    render(<StatusSelect applicantId={3} status="offer" />);
    expect(select().value).toBe("offer");
    expect(Array.from(select().options).map((o) => o.text)).toEqual([
      "In progress",
      "Offer",
      "Rejected",
      "Withdrawn",
    ]);
  });

  it("saves the new status and refreshes", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    render(<StatusSelect applicantId={3} status="inProgress" />);

    fireEvent.change(select(), { target: { value: "rejected" } });

    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/applicants/3");
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(init.body)).toEqual({ status: "rejected" });
    expect(select().value).toBe("rejected");
  });

  it("on failure reverts and shows a fixed message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    render(<StatusSelect applicantId={3} status="inProgress" />);

    fireEvent.change(select(), { target: { value: "offer" } });

    expect(await screen.findByText("Could not change the status. Please try again.")).toBeTruthy();
    expect(select().value).toBe("inProgress");
    expect(refresh).not.toHaveBeenCalled();
  });
});
