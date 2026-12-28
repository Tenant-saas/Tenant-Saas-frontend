import { Navigate, Outlet } from 'react-router-dom';
import { BUSINESS_ADMIN_HOME, useAuth } from '../../shared/hooks/useAuth.jsx';

export default function RequirePlatformAdmin() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (session.platformAdmin === false) return <Navigate to={BUSINESS_ADMIN_HOME} replace />;
  return <Outlet />;
}
