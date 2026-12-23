import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/shared/Button';
import ErrorAlert from '../../components/shared/ErrorAlert';
import Input from '../../components/shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { useAuthStore } from '../../store/authStore';
import AuthPageShell from './AuthPageShell';

export default function ForgotPasswordPage() {
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const fieldErrors = useAuthStore((state) => state.fieldErrors);
  const forgotPassword = useAuthStore((state) => state.forgotPassword);

  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Réponse identique, email présent ou non (anti-enumeration, doc §3.b).
    const ok = await forgotPassword(email);
    if (ok) setSent(true);
  };

  return (
    <AuthPageShell title="Mot de passe oublié">
      {sent ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Si un compte existe pour <strong>{email}</strong>, un email de réinitialisation vient
            d&apos;être envoyé.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="forgot-email"
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={firstFieldMessage(fieldErrors, 'email')}
            required
          />
          <ErrorAlert error={error} />
          <Button type="submit" loading={loading}>
            Envoyer l&apos;email
          </Button>
        </form>
      )}
      <div className="mt-4 text-center">
        <Link to="/login" className="text-sm text-blue-600 hover:underline">
          Retour à la connexion
        </Link>
      </div>
    </AuthPageShell>
  );
}