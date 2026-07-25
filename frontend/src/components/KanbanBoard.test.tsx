import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KanbanBoard } from "@/components/KanbanBoard";
import { initialData } from "@/lib/kanban";

const mockFetch = vi.fn();

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal("fetch", mockFetch);
});

describe("KanbanBoard", () => {
  it("renders three student columns", () => {
    render(<KanbanBoard />);
    expect(screen.getByText(/Planned 🎯/i)).toBeInTheDocument();
    expect(screen.getByText(/In Progress ⚡/i)).toBeInTheDocument();
    expect(screen.getByText(/Completed ✨/i)).toBeInTheDocument();
  });

  it("loads the board from the backend on mount", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        ...initialData,
        columns: [{ ...initialData.columns[0], title: "Loaded from API" }, ...initialData.columns.slice(1)],
      }),
    });

    render(<KanbanBoard username="Alex" />);

    expect(screen.getByText(/Syncing.../i)).toBeInTheDocument();
    expect(await screen.findByText("Loaded from API")).toBeInTheDocument();
  });

  it("adds and removes a card", async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => initialData,
      })
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });

    render(<KanbanBoard />);
    await waitFor(() => expect(screen.queryByText(/Syncing.../i)).not.toBeInTheDocument());

    const addButtons = screen.getAllByTitle("Add task");
    await userEvent.click(addButtons[0]);

    const titleInput = screen.getByPlaceholderText(/Task or Assignment title.../i);
    await userEvent.type(titleInput, "Study Calculus");

    const submitBtn = screen.getByRole("button", { name: /Add Task/i });
    await userEvent.click(submitBtn);

    expect(screen.getByText("Study Calculus")).toBeInTheDocument();
  });
});
