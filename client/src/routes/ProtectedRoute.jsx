import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../context/useAuth';
import { hasPermission } from '../constants/permissions';
import LoadingScreen from '../components/common/LoadingScreen';

function ProtectedRoute({ permission }) {
  const { admin, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (permission && !hasPermission(admin?.role, permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
