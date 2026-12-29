import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { FullScreenLoader } from '@/components/ui/Spinner';

export function PublicOnlyRoute() {
  const { user, loading, isPasswordRecovery } = useAuth();

  if (loading) {
    return <FullScreenLoader label="Preparing AutoVogue showroom..." />;
  }

  if (user && !isPasswordRecovery) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
