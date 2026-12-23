import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import DashboardPage from "../DashboardPage";
import dashboardService from "../../../services/dashboardService";
import { useAuth } from "../../../context/useAuth";

vi.mock("../../../context/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../../../services/dashboardService", () => ({
  default: {
    getOverview: vi.fn(),
  },
}));

const getMockOverview = () => {
  const now = new Date();

  const previousMonth = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    1,
  );

  return {
    totalEmployees: 6,
    activeEmployees: 4,
    inactiveEmployees: 2,
    totalCategories: 3,

    categoryDistribution: [
      {
        categoryId: "category-001",
        categoryName: "Engineering",
        employeeCount: 4,
      },
      {
        categoryId: "category-002",
        categoryName: "Finance",
        employeeCount: 2,
      },
    ],

    monthlyHiring: [
      {
        year: previousMonth.getFullYear(),
        month: previousMonth.getMonth() + 1,
        employeeCount: 2,
      },
      {
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        employeeCount: 4,
      },
    ],

    recentEmployees: [
      {
        _id: "employee-001",
        firstName: "Amina",
        lastName: "Yusuf",
        email: "amina@example.com",
        position: "Software Developer",
        status: "active",
        category: {
          name: "Engineering",
        },
        createdAt: "2026-12-10T10:00:00.000Z",
      },
    ],
  };
};

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      admin: {
        name: "Test Administrator",
        role: "super_admin",
      },
    });

    dashboardService.getOverview.mockResolvedValue(
      getMockOverview(),
    );
  });

  it("loads the dashboard overview and displays the administrator welcome message", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Dashboard Overview",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Welcome back, Test Administrator/),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(dashboardService.getOverview).toHaveBeenCalledTimes(1);
    });
  });

  it("displays employee statistics and status percentages", async () => {
    renderDashboard();

    const totalEmployeesCard = screen
      .getByText("Total Employees")
      .closest("article");

    const activeEmployeesCard = screen
      .getByText("Active Employees")
      .closest("article");

    const inactiveEmployeesCard = screen
      .getByText("Inactive Employees")
      .closest("article");

    const categoriesCard = screen
      .getByText("Categories", { selector: "p" })
      .closest("article");

    await waitFor(() => {
      expect(
        within(totalEmployeesCard).getByText("6"),
      ).toBeInTheDocument();

      expect(
        within(activeEmployeesCard).getByText("4"),
      ).toBeInTheDocument();

      expect(
        within(inactiveEmployeesCard).getByText("2"),
      ).toBeInTheDocument();

      expect(
        within(categoriesCard).getByText("3"),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("66.7% of employees"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("33.3% of employees"),
    ).toBeInTheDocument();
  });

  it("displays employee distribution by category", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Employees by Category",
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText("Engineering")).toHaveLength(2);
      expect(screen.getByText("Finance")).toBeInTheDocument();
    });

    expect(screen.getByText("(66.7%)")).toBeInTheDocument();
    expect(screen.getByText("(33.3%)")).toBeInTheDocument();

    expect(
      screen.getByRole("link", {
        name: /View categories/i,
      }),
    ).toHaveAttribute("href", "/categories");
  });

  it("displays monthly hiring trends", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Monthly Hiring Trends",
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByTitle(/2 employees/),
      ).toBeInTheDocument();

      expect(
        screen.getByTitle(/4 employees/),
      ).toBeInTheDocument();
    });
  });

  it("displays recently added employees", async () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Recent Employees",
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Amina Yusuf")).toBeInTheDocument();
      expect(
        screen.getByText("amina@example.com"),
      ).toBeInTheDocument();

      expect(
        screen.getByText("Software Developer"),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", {
        name: /View all employees/i,
      }),
    ).toHaveAttribute("href", "/employees");
  });

  it("refreshes dashboard data when the Refresh button is clicked", async () => {
    const user = userEvent.setup();

    renderDashboard();

    await screen.findByText("Amina Yusuf");

    const refreshButton = screen.getByRole("button", {
      name: /Refresh/i,
    });

    await user.click(refreshButton);

    await waitFor(() => {
      expect(dashboardService.getOverview).toHaveBeenCalledTimes(2);
    });
  });

  it("displays API errors and successfully retries loading dashboard data", async () => {
    const user = userEvent.setup();

    dashboardService.getOverview
      .mockRejectedValueOnce({
        response: {
          data: {
            message: "Dashboard unavailable",
          },
        },
      })
      .mockResolvedValueOnce(getMockOverview());

    renderDashboard();

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent("Dashboard unavailable");

    const retryButton = screen.getByRole("button", {
      name: "Try again",
    });

    await user.click(retryButton);

    await waitFor(() => {
      expect(dashboardService.getOverview).toHaveBeenCalledTimes(2);
    });

    expect(
      await screen.findByText("Amina Yusuf"),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("alert"),
    ).not.toBeInTheDocument();
  });
});
