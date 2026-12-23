import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import EmployeesPage from "../EmployeesPage";
import employeeService from "../../../services/employeeService";
import categoryService from "../../../services/categoryService";
import { useAuth } from "../../../context/useAuth";

vi.mock("../../../context/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../../../services/employeeService", () => ({
  default: {
    getEmployees: vi.fn(),
    getEmployeeById: vi.fn(),
    createEmployee: vi.fn(),
    updateEmployee: vi.fn(),
    deleteEmployee: vi.fn(),
  },
}));

vi.mock("../../../services/categoryService", () => ({
  default: {
    getCategories: vi.fn(),
    getCategoryById: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}));

vi.mock("../EmployeeFormModal", () => ({
  default: ({ isEditing = false }) => (
    <div role="dialog">
      {isEditing ? "Edit Employee Form" : "Add Employee Form"}
    </div>
  ),
}));

vi.mock("../EmployeeDetailsModal", () => ({
  default: ({ employee }) => (
    <div role="dialog">
      Employee Details: {employee.firstName} {employee.lastName}
    </div>
  ),
}));

vi.mock("../DeleteConfirmationModal", () => ({
  default: ({ employee }) => (
    <div role="dialog">
      Delete Employee: {employee.firstName} {employee.lastName}
    </div>
  ),
}));

const employee = {
  _id: "employee-001",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  position: "Software Developer",
  salary: 5000,
  status: "active",
  category: {
    _id: "category-001",
    name: "IT",
  },
};

const roles = [
  {
    role: "super_admin",
    canCreate: true,
    canUpdate: true,
    canDelete: true,
  },
  {
    role: "hr_manager",
    canCreate: true,
    canUpdate: true,
    canDelete: true,
  },
  {
    role: "hr_staff",
    canCreate: true,
    canUpdate: true,
    canDelete: false,
  },
  {
    role: "viewer",
    canCreate: false,
    canUpdate: false,
    canDelete: false,
  },
];

describe("EmployeesPage role-based interface", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      admin: {
        role: "super_admin",
      },
    });

    employeeService.getEmployees.mockResolvedValue({
      data: [employee],
      totalEmployees: 1,
      totalPages: 1,
    });

    categoryService.getCategories.mockResolvedValue({
      data: [
        {
          _id: "category-001",
          name: "IT",
        },
      ],
    });
  });

  it.each(roles)(
    "$role sees the correct employee management actions",
    async ({ role, canCreate, canUpdate, canDelete }) => {
      useAuth.mockReturnValue({
        admin: { role },
      });

      render(<EmployeesPage />);

      expect(await screen.findByText("John Doe")).toBeInTheDocument();

      if (canCreate) {
        expect(
          screen.getByRole("button", { name: "Add Employee" }),
        ).toBeInTheDocument();
      } else {
        expect(
          screen.queryByRole("button", { name: "Add Employee" }),
        ).not.toBeInTheDocument();
      }
      if (canUpdate) {
        expect(
          screen.getByRole("button", { name: "Edit John Doe" }),
        ).toBeInTheDocument();
      } else {
        expect(
          screen.queryByRole("button", { name: "Edit John Doe" }),
        ).not.toBeInTheDocument();
      }

      if (canDelete) {
        expect(
          screen.getByRole("button", { name: "Delete John Doe" }),
        ).toBeInTheDocument();
      } else {
        expect(
          screen.queryByRole("button", { name: "Delete John Doe" }),
        ).not.toBeInTheDocument();
      }

      expect(
        screen.getByRole("button", { name: "View John Doe" }),
      ).toBeInTheDocument();
    },
  );

  it("opens the Add Employee modal for an authorized role", async () => {
    const user = userEvent.setup();

    render(<EmployeesPage />);

    await user.click(
      await screen.findByRole("button", { name: "Add Employee" }),
    );

    expect(screen.getByRole("dialog")).toHaveTextContent("Add Employee Form");
  });

  it("opens the Edit Employee modal for an authorized role", async () => {
    const user = userEvent.setup();

    render(<EmployeesPage />);

    await user.click(
      await screen.findByRole("button", { name: "Edit John Doe" }),
    );

    expect(screen.getByRole("dialog")).toHaveTextContent("Edit Employee Form");
  });

  it("opens the Delete confirmation modal for an authorized role", async () => {
    const user = userEvent.setup();

    render(<EmployeesPage />);

    await user.click(
      await screen.findByRole("button", { name: "Delete John Doe" }),
    );

    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Delete Employee: John Doe",
    );
  });

  it("allows Viewer to view employee details without management actions", async () => {
    const user = userEvent.setup();

    useAuth.mockReturnValue({
      admin: { role: "viewer" },
    });

    render(<EmployeesPage />);

    await user.click(
      await screen.findByRole("button", { name: "View John Doe" }),
    );

    expect(screen.getByRole("dialog")).toHaveTextContent(
      "Employee Details: John Doe",
    );

    expect(
      screen.queryByRole("button", { name: "Add Employee" }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Edit John Doe" }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Delete John Doe" }),
    ).not.toBeInTheDocument();
  });

  it("loads employees and categories from their services", async () => {
    render(<EmployeesPage />);

    await waitFor(() => {
      expect(employeeService.getEmployees).toHaveBeenCalledWith({
        search: "",
        category: "",
        status: "",
        page: 1,
        limit: 10,
      });

      expect(categoryService.getCategories).toHaveBeenCalled();
    });
  });
});
