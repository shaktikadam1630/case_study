import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export function ProtectedRoute() {
  const { state } = useAuth();

  if (state.status === 'loading') {
    return (
      <div style={{ padding: 24 }}>
        <p>Loading…</p>
      </div>
    );
  }

  if (state.status === 'unauthenticated') return <Navigate to="/login" replace />;

  return <Outlet />;
}

