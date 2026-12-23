import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import CategoriesPage from '../CategoriesPage';
import categoryService from '../../../services/categoryService';
import { useAuth } from '../../../context/useAuth';

vi.mock('../../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../services/categoryService', () => ({
  default: {
    getCategories: vi.fn(),
    getCategoryById: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
  },
}));

vi.mock('../CategoryFormModal', () => ({
  default: ({ initialData }) => (
    <div role="dialog">
      {initialData ? 'Edit Category Form' : 'Add Category Form'}
    </div>
  ),
}));

vi.mock('../DeleteCategoryModal', () => ({
  default: ({ category }) => (
    <div role="dialog">
      Delete Category: {category.name}
    </div>
  ),
}));

const category = {
  _id: 'category-001',
  name: 'IT',
  description: 'Information Technology department',
  createdAt: '2026-01-15T10:00:00.000Z',
};

const roles = [
  {
    role: 'super_admin',
    canManage: true,
  },
  {
    role: 'hr_manager',
    canManage: true,
  },
  {
    role: 'hr_staff',
    canManage: false,
  },
  {
    role: 'viewer',
    canManage: false,
  },
];

describe('CategoriesPage role-based interface', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      admin: {
        role: 'super_admin',
      },
    });

    categoryService.getCategories.mockResolvedValue({
      data: [category],
    });
  });

  it.each(roles)(
    '$role sees the correct category management actions',
    async ({ role, canManage }) => {
      useAuth.mockReturnValue({
        admin: { role },
      });

      render(<CategoriesPage />);

      expect(
        await screen.findByText('IT'),
      ).toBeInTheDocument();

      if (canManage) {
        expect(
          screen.getAllByRole('button', { name: 'Add Category' }).length,
        ).toBeGreaterThan(0);

        expect(
          screen.getByRole('button', { name: 'Edit IT' }),
        ).toBeInTheDocument();

        expect(
          screen.getByRole('button', { name: 'Delete IT' }),
        ).toBeInTheDocument();
      } else {
        expect(
          screen.queryByRole('button', { name: 'Add Category' }),
        ).not.toBeInTheDocument();

        expect(
          screen.queryByRole('button', { name: 'Edit IT' }),
        ).not.toBeInTheDocument();

        expect(
          screen.queryByRole('button', { name: 'Delete IT' }),
        ).not.toBeInTheDocument();
      }
    },
  );

  it('opens the Add Category modal for an authorized role', async () => {
    const user = userEvent.setup();

    render(<CategoriesPage />);

    await user.click(
      await screen.findByRole('button', { name: 'Add Category' }),
    );

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Add Category Form',
    );
  });

  it('opens the Edit Category modal for an authorized role', async () => {
    const user = userEvent.setup();

    render(<CategoriesPage />);

    await user.click(
      await screen.findByRole('button', { name: 'Edit IT' }),
    );

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Edit Category Form',
    );
  });

  it('opens the Delete Category modal for an authorized role', async () => {
    const user = userEvent.setup();

    render(<CategoriesPage />);

    await user.click(
      await screen.findByRole('button', { name: 'Delete IT' }),
    );

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Delete Category: IT',
    );
  });

  it('allows Viewer to read categories without management actions', async () => {
    const user = userEvent.setup();

    useAuth.mockReturnValue({
      admin: { role: 'viewer' },
    });

    render(<CategoriesPage />);

    expect(
      await screen.findByText('IT'),
    ).toBeInTheDocument();

    await user.type(
      screen.getByRole('searchbox', { name: 'Search categories' }),
      'Information',
    );

    expect(screen.getByText('No matching categories')).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: 'Add Category' }),
    ).not.toBeInTheDocument();
  });

  it('loads categories from the category service', async () => {
    render(<CategoriesPage />);

    await waitFor(() => {
      expect(categoryService.getCategories).toHaveBeenCalled();
    });

    expect(
      await screen.findByText('Information Technology department'),
    ).toBeInTheDocument();
  });
});
