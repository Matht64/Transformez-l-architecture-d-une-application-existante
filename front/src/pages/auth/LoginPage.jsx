import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/shared/Button';
import ErrorAlert from '../../components/shared/ErrorAlert';
import Input from '../../components/shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { useAuthStore } from '../../store/authStore';
import AuthPageShell from './AuthPageShell';

export default function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const fieldErrors = useAuthStore((state) => state.fieldErrors);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (token && user) return <Navigate to="/notes" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const ok = await login(email, password);
    if (ok) navigate('/notes', { replace: true });
  };

  return (
    <AuthPageShell title="Connexion">
      {location.state?.registered && (
        <p className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          Compte créé. Connectez-vous.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'email')}
          required
        />
        <Input
          id="login-password"
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'password')}
          required
        />
        <ErrorAlert error={error} />
        <Button type="submit" loading={loading}>
          Se connecter
        </Button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/forgot-password" className="text-blue-600 hover:underline">
          Mot de passe oublié ?
        </Link>
        <Link to="/register" className="text-blue-600 hover:underline">
          Créer un compte
        </Link>
      </div>
    </AuthPageShell>
  );
}