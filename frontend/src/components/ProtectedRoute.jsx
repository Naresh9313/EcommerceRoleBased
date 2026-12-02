import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner text="Verifying session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="card empty-state" style={{ maxWidth: 520, margin: '48px auto' }}>
        <ShieldAlert
          size={44}
          color="#dc2626"
          style={{ margin: '0 auto 12px' }}
        />
        <h3>403 — Access Denied</h3>
        <p>
          Your current role (<strong>{user?.role}</strong>) does not have
          permission to view this page.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Storefront
        </Link>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
