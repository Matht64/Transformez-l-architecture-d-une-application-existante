import { Navigate, Outlet } from 'react-router-dom';
import Spinner from '../shared/Spinner';
import { useAuthStore } from '../../store/authStore';

/**
 * Garde des routes protégées (ADR 0010) :
 * - pas de token → /login ;
 * - token sans user (bootstrap fetchMe en cours) → écran de chargement ;
 * - session purgée (401, logout, deleteAccount) → token à null → /login.
 */
export default function AuthGuard() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  if (!token) return <Navigate to="/login" replace />;
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return <Outlet />;
}