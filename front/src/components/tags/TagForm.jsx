import { useState } from 'react';
import Button from '../shared/Button';
import ErrorAlert from '../shared/ErrorAlert';
import Input from '../shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';

/**
 * Formulaire de création de tag (le 409 « doublon » arrive en erreur
 * globale ; le 422 en erreur par champ — doc §3.b).
 */
export default function TagForm({
  submitLabel = 'Créer le tag',
  onSubmit,
  loading = false,
  error = null,
  fieldErrors = null,
}) {
  const [name, setName] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    const ok = await onSubmit(name.trim());
    if (ok) setName('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="tag-name"
            label="Nom du tag"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={50}
            placeholder="ex. Développement"
            error={firstFieldMessage(fieldErrors, 'name')}
          />
        </div>
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
      <ErrorAlert error={error} />
    </form>
  );
}