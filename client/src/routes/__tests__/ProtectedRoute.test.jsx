import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';

import ProtectedRoute from '../ProtectedRoute';
import { useAuth } from '../../context/useAuth';
import { PERMISSIONS } from '../../constants/permissions';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../components/common/LoadingScreen', () => ({
  default: () => <div>Loading application...</div>,
}));

function LoginPage() {
  const location = useLocation();

  return (
    <div>
      Login Page
      {location.state?.from?.pathname && (
        <span>Redirected from: {location.state.from.pathname}</span>
      )}
    </div>
  );
}

function renderProtectedRoute(initialEntry = '/private') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard Page</div>} />

        <Route element={<ProtectedRoute permission={PERMISSIONS.EMPLOYEES_DELETE} />}>
          <Route path="/private" element={<div>Protected Content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the loading screen while authentication is loading', () => {
    useAuth.mockReturnValue({
      admin: null,
      isAuthenticated: false,
      loading: true,
    });

    renderProtectedRoute();

    expect(screen.getByText('Loading application...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated users to login', () => {
    useAuth.mockReturnValue({
      admin: null,
      isAuthenticated: false,
      loading: false,
    });

    renderProtectedRoute();

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.getByText('Redirected from: /private')).toBeInTheDocument();
  });

  it('redirects users without the required permission to the dashboard', () => {
    useAuth.mockReturnValue({
      admin: { role: 'viewer' },
      isAuthenticated: true,
      loading: false,
    });

    renderProtectedRoute();

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('allows users with the required permission to access protected content', () => {
    useAuth.mockReturnValue({
      admin: { role: 'super_admin' },
      isAuthenticated: true,
      loading: false,
    });

    renderProtectedRoute();

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
