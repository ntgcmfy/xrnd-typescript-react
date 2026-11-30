// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmDelete } from "./confirm-delete";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ConfirmDelete", () => {
  it("pressing Delete shows the question on the same screen", () => {
    render(<ConfirmDelete message="Delete this?" onConfirm={vi.fn()} />);
    expect(screen.queryByText("Delete this?")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(screen.getByText("Delete this?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Yes" })).toBeTruthy();
  });

  it("pressing Yes calls onConfirm", async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<ConfirmDelete message="Delete this?" onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });

  it("pressing No goes back without deleting", () => {
    const onConfirm = vi.fn();
    render(<ConfirmDelete message="Delete this?" onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "No" }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByText("Delete this?")).toBeNull();
    expect(screen.getByRole("button", { name: "Delete" })).toBeTruthy();
  });

  it("when Yes fails, shows an error and keeps the question", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const onConfirm = vi.fn().mockRejectedValue(new Error("500"));
    render(<ConfirmDelete message="Delete this?" onConfirm={onConfirm} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes" }));

    expect(await screen.findByText("Could not delete. Please try again.")).toBeTruthy();
    expect(screen.getByText("Delete this?")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Yes" }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("when the question appears, No is focused", () => {
    render(<ConfirmDelete message="Delete this?" onConfirm={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "No" }));
  });
});
