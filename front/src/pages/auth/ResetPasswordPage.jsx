import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/shared/Button';
import ErrorAlert from '../../components/shared/ErrorAlert';
import Input from '../../components/shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { useAuthStore } from '../../store/authStore';
import AuthPageShell from './AuthPageShell';

/**
 * Réinitialisation du mot de passe — le token arrive dans l'URL de l'email
 * (query string `?token=…&email=…`).
 */
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const emailFromLink = searchParams.get('email') ?? '';

  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const fieldErrors = useAuthStore((state) => state.fieldErrors);
  const resetPassword = useAuthStore((state) => state.resetPassword);
  const navigate = useNavigate();

  const [email, setEmail] = useState(emailFromLink);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) {
      setLocalError('Lien de réinitialisation invalide ou expiré.');
      return;
    }
    if (password !== confirm) {
      setLocalError('La confirmation ne correspond pas au mot de passe.');
      return;
    }
    setLocalError(null);
    const ok = await resetPassword(token, email.trim(), password);
    if (ok) navigate('/login', { replace: true });
  };

  return (
    <AuthPageShell title="Nouveau mot de passe">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input id="reset-email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={firstFieldMessage(fieldErrors, 'email')} required />
        <Input
          id="reset-password"
          label="Nouveau mot de passe"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={firstFieldMessage(fieldErrors, 'password')}
          required
        />
        <Input
          id="reset-confirm"
          label="Confirmation"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
        />
        <ErrorAlert error={localError ?? error} />
        <Button type="submit" loading={loading}>
          Réinitialiser le mot de passe
        </Button>
      </form>
      <div className="mt-4 text-center">
        <Link to="/login" className="text-sm text-blue-600 hover:underline">
          Retour à la connexion
        </Link>
      </div>
    </AuthPageShell>
  );
}