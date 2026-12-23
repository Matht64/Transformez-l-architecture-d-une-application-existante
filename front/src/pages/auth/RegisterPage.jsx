import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../../components/shared/Button';
import ErrorAlert from '../../components/shared/ErrorAlert';
import Input from '../../components/shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { useAuthStore } from '../../store/authStore';
import AuthPageShell from './AuthPageShell';

export default function RegisterPage() {
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const fieldErrors = useAuthStore((state) => state.fieldErrors);
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState(null);

  // Déjà connecté → l'inscription n'a plus lieu d'être.
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  if (token && user) return <Navigate to="/notes" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== confirm) {
      setLocalError('La confirmation ne correspond pas au mot de passe.');
      return;
    }
    setLocalError(null);
    const result = await register(name.trim(), email.trim(), password);
    if (!result.ok) return;
    // ADR 0010 : auto-login si la réponse contient un token, sinon /login.
    navigate(result.logged ? '/notes' : '/login', {
      replace: true,
      state: result.logged ? undefined : { registered: true },
    });
  };

  return (
    <AuthPageShell title="Créer un compte">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="register-name"
          label="Nom"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'name')}
          required
        />
        <Input
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'email')}
          required
        />
        <Input
          id="register-password"
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'password')}
          required
        />
        <Input
          id="register-confirm"
          label="Confirmation"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
        />
        <ErrorAlert error={localError ?? error} />
        <Button type="submit" loading={loading}>
          Créer le compte
        </Button>
      </form>
      <p className="mt-4 text-center text-sm">
        Déjà un compte ?{' '}
        <Link to="/login" className="text-blue-600 hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthPageShell>
  );
}