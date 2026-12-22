import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader text="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackPath =
      user?.role === 'admin'
        ? '/admin/dashboard'
        : user?.role === 'employer'
          ? '/employer/dashboard'
          : '/seeker/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}
