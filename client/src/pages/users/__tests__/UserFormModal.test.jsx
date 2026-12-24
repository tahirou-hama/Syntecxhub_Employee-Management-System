import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import UserFormModal from "../UserFormModal";

const defaultProps = {
  onClose: vi.fn(),
  onSubmit: vi.fn(),
  submitting: false,
};

describe("UserFormModal role selector", () => {
  it("allows role selection when creating a user", () => {
    render(<UserFormModal {...defaultProps} />);

    const roleSelect = screen.getByRole("combobox", {
      name: /User Role/,
    });

    expect(roleSelect).toBeEnabled();
    expect(roleSelect).toHaveValue("hr_staff");
  });

  it("allows role selection when editing another user", () => {
    render(
      <UserFormModal
        {...defaultProps}
        initialData={{
          _id: "user-002",
          name: "Test User",
          email: "test@example.com",
          role: "viewer",
        }}
        canChangeRole
      />,
    );

    const roleSelect = screen.getByRole("combobox", {
      name: /User Role/,
    });

    expect(roleSelect).toBeEnabled();
    expect(roleSelect).toHaveValue("viewer");
  });

  it("prevents role changes when editing your own account", () => {
    render(
      <UserFormModal
        {...defaultProps}
        initialData={{
          _id: "user-001",
          name: "Current Administrator",
          email: "admin@example.com",
          role: "super_admin",
        }}
        canChangeRole={false}
      />,
    );

    const roleSelect = screen.getByRole("combobox", {
      name: /User Role/,
    });

    expect(roleSelect).toBeDisabled();

    expect(
      screen.getByText("You cannot change your own account role."),
    ).toBeInTheDocument();
  });

  it("disables role selection while submitting", () => {
    render(
      <UserFormModal
        {...defaultProps}
        submitting
      />,
    );

    expect(
      screen.getByRole("combobox", { name: /User Role/ }),
    ).toBeDisabled();
  });

  it("allows an authorized user to select a different role", async () => {
    const user = userEvent.setup();

    render(<UserFormModal {...defaultProps} />);

    const roleSelect = screen.getByRole("combobox", {
      name: /User Role/,
    });

    await user.selectOptions(roleSelect, "hr_manager");

    expect(roleSelect).toHaveValue("hr_manager");
  });
});
