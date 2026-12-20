import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../context/useAuth';
import LoadingScreen from '../components/common/LoadingScreen';

function PublicRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default PublicRoute;