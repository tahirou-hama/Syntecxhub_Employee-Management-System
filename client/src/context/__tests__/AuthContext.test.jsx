import { useContext, useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import AuthContext from "../AuthContext.js";
import { AuthProvider } from "../AuthContext.jsx";

import authService from "../../services/authService";

vi.mock("../../services/authService", () => ({
  default: {
    login: vi.fn(),
    logout: vi.fn(),
    getCurrentAdmin: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
  },
}));

function AuthConsumer() {
  const { admin, isAuthenticated, logout } = useContext(AuthContext);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      setLogoutError("Logout request failed.");
    }
  };

  return (
    <div>
      <p>{admin?.name || "No authenticated user"}</p>
      <p>{String(isAuthenticated)}</p>

      <button type="button" onClick={handleLogout}>
        Logout
      </button>

      {logoutError && <p role="alert">{logoutError}</p>}
    </div>
  );
}

describe("AuthProvider logout", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    authService.getCurrentAdmin.mockResolvedValue({
      data: {
        admin: {
          _id: "admin-001",
          name: "Test Administrator",
          email: "admin@example.com",
          role: "super_admin",
        },
      },
    });
  });

  it("clears local authentication state when the logout API request fails", async () => {
    const user = userEvent.setup();

    authService.logout.mockRejectedValue(
      new Error("Network error"),
    );

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    // Wait for the initial authenticated session to load.
    expect(
      await screen.findByText("Test Administrator"),
    ).toBeInTheDocument();

    expect(screen.getByText("true")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Logout" }));

    // Local authentication must be cleared despite the API failure.
    await waitFor(() => {
      expect(
        screen.getByText("No authenticated user"),
      ).toBeInTheDocument();

      expect(screen.getByText("false")).toBeInTheDocument();
    });

    // The API error is still propagated to the caller.
    expect(
      screen.getByRole("alert"),
    ).toHaveTextContent("Logout request failed.");

    expect(authService.logout).toHaveBeenCalledTimes(1);
  });
});
