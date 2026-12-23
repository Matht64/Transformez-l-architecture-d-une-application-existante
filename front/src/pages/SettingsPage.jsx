import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/shared/Button';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import ErrorAlert from '../components/shared/ErrorAlert';
import Input from '../components/shared/Input';
import { useTheme } from '../hooks/useTheme';
import { firstFieldMessage } from '../lib/fieldErrors';
import { useAuthStore } from '../store/authStore';

function SuccessNote({ message }) {
  if (!message) return null;
  return (
    <p className="rounded-md bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
      {message}
    </p>
  );
}

const sectionClass = 'rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const fieldErrors = useAuthStore((state) => state.fieldErrors);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const updatePassword = useAuthStore((state) => state.updatePassword);
  const deleteAccount = useAuthStore((state) => state.deleteAccount);
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  // Profil
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [profileMessage, setProfileMessage] = useState(null);

  // Mot de passe
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordMessage, setPasswordMessage] = useState(null);
  const [localError, setLocalError] = useState(null);

  // Suppression du compte
  const [deletePassword, setDeletePassword] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleProfile = async (event) => {
    event.preventDefault();
    const ok = await updateProfile({ name: name.trim(), email: email.trim() });
    setProfileMessage(ok ? 'Profil mis à jour.' : null);
  };

  const handlePassword = async (event) => {
    event.preventDefault();
    if (password !== confirm) {
      setLocalError('La confirmation ne correspond pas au mot de passe.');
      return;
    }
    setLocalError(null);
    const ok = await updatePassword({ current_password: currentPassword, password });
    setPasswordMessage(ok ? 'Mot de passe modifié.' : null);
    if (ok) {
      setCurrentPassword('');
      setPassword('');
      setConfirm('');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const ok = await deleteAccount(deletePassword);
    setDeleting(false);
    if (ok) navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Paramètres</h1>

      <section className={sectionClass}>
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Profil</h2>
        <form onSubmit={handleProfile} className="space-y-3">
          <Input id="profile-name" label="Nom" value={name} onChange={(event) => setName(event.target.value)} error={firstFieldMessage(fieldErrors, 'name')} />
          <Input id="profile-email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={firstFieldMessage(fieldErrors, 'email')} />
          <SuccessNote message={profileMessage} />
          <Button type="submit" loading={loading}>
            Enregistrer
          </Button>
        </form>
      </section>

      <section className={sectionClass}>
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Mot de passe</h2>
        <form onSubmit={handlePassword} className="space-y-3">
          <Input id="current-password" label="Mot de passe actuel" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} error={firstFieldMessage(fieldErrors, 'current_password')} />
          <Input id="new-password" label="Nouveau mot de passe" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={firstFieldMessage(fieldErrors, 'password')} />
          <Input id="confirm-password" label="Confirmation" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
          <ErrorAlert error={localError} />
          <SuccessNote message={passwordMessage} />
          <Button type="submit" loading={loading}>
            Changer le mot de passe
          </Button>
        </form>
      </section>

      <section className={sectionClass}>
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Apparence</h2>
        <select
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          aria-label="Apparence"
        >
          <option value="system">Système</option>
          <option value="light">Clair</option>
          <option value="dark">Sombre</option>
        </select>
      </section>

      <section className={`${sectionClass} border-red-200 dark:border-red-900`}>
        <h2 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">Supprimer le compte</h2>
        <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
          Toutes vos notes, tags et relations seront supprimés définitivement.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Input
            id="delete-password"
            label="Mot de passe (confirmation)"
            type="password"
            value={deletePassword}
            onChange={(event) => setDeletePassword(event.target.value)}
            className="max-w-xs"
          />
          <Button variant="danger" onClick={() => setConfirmingDelete(true)} disabled={!deletePassword}>
            Supprimer mon compte
          </Button>
        </div>
      </section>

      <ErrorAlert error={error} />

      <ConfirmDialog
        open={confirmingDelete}
        title="Supprimer le compte"
        message="Vos notes, tags et relations seront définitivement supprimés. Cette action est irréversible."
        confirmLabel="Supprimer définitivement"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </div>
  );
}