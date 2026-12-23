import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorAlert from '../../components/shared/ErrorAlert';
import Spinner from '../../components/shared/Spinner';
import { useAuthStore } from '../../store/authStore';
import AuthPageShell from './AuthPageShell';

/**
 * Lien de vérification d'email : le lien de l'email pointe vers
 * /verify-email/{id}/{hash} ; la page appelle l'endpoint signé et affiche
 * le résultat (doc §3.b).
 */
export default function EmailVerificationPage() {
  const { id, hash } = useParams();
  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const error = useAuthStore((state) => state.error);
  const [verified, setVerified] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    verifyEmail(id, hash).then((ok) => {
      setVerified(ok);
      setStarted(true);
    });
  }, [id, hash, verifyEmail]);

  return (
    <AuthPageShell title="Vérification de l'email">
      {!started ? (
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      ) : verified ? (
        <div className="space-y-4 text-center">
          <p className="text-sm text-green-700 dark:text-green-400">Email vérifié avec succès.</p>
          <Link to="/login" className="text-sm text-blue-600 hover:underline">
            Se connecter
          </Link>
        </div>
      ) : (
        <div className="space-y-4 text-center">
          <ErrorAlert error={error ?? 'Lien de vérification invalide ou expiré.'} />
          <Link to="/login" className="text-sm text-blue-600 hover:underline">
            Se connecter
          </Link>
        </div>
      )}
    </AuthPageShell>
  );
}