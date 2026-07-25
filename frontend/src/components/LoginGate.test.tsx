import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginGate } from "@/components/LoginGate";

describe("LoginGate", () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it("shows the login screen before sign in", () => {
    render(<LoginGate />);

    expect(screen.getByRole("heading", { name: /Welcome to Your Study Desk/i })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /Good (morning|afternoon|evening|night)/i })
    ).not.toBeInTheDocument();
  });

  it("rejects invalid credentials", async () => {
    render(<LoginGate />);

    await userEvent.clear(screen.getByPlaceholderText(/e.g. Radhi/i));
    await userEvent.type(screen.getByPlaceholderText(/e.g. Radhi/i), "wronguser");
    await userEvent.clear(screen.getByPlaceholderText(/password/i));
    await userEvent.type(screen.getByPlaceholderText(/password/i), "wrongpass");
    await userEvent.click(screen.getByRole("button", { name: /Enter Study Companion/i }));

    expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /Good (morning|afternoon|evening|night)/i })
    ).not.toBeInTheDocument();
  });

  it("shows the board after valid sign in", async () => {
    render(<LoginGate />);

    await userEvent.click(screen.getByRole("button", { name: /Enter Study Companion/i }));

    expect(
      await screen.findByRole("heading", { name: /Good (morning|afternoon|evening|night)/i })
    ).toBeInTheDocument();
  });

  it("logs out and returns to the login screen", async () => {
    render(<LoginGate />);

    await userEvent.click(screen.getByRole("button", { name: /Enter Study Companion/i }));
    const logoutBtn = await screen.findByRole("button", { name: /Log Out/i });
    await userEvent.click(logoutBtn);

    expect(screen.getByRole("heading", { name: /Welcome to Your Study Desk/i })).toBeInTheDocument();
  });
});
