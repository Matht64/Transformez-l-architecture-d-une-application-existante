import { useEffect, useState } from 'react';
import Button from '../shared/Button';
import Input from '../shared/Input';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { useTagsStore } from '../../store/tagsStore';
import TagPicker from './TagPicker';

/**
 * Formulaire de création / édition de note (le composant n'appelle pas
 * l'API : `onSubmit({ text, tagIds })` est fourni par la page, qui délègue
 * au store — doc §3.c). Le formulaire se réinitialise en cas de succès.
 */
export default function NoteForm({
  initialText = '',
  initialTagIds = [],
  submitLabel = 'Ajouter la note',
  onSubmit,
  loading = false,
  fieldErrors = null,
}) {
  const [text, setText] = useState(initialText);
  const [tagIds, setTagIds] = useState(initialTagIds);
  const tags = useTagsStore((state) => state.tags);
  const fetchTags = useTagsStore((state) => state.fetchTags);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const textError = firstFieldMessage(fieldErrors, 'text');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    const ok = await onSubmit({ text: text.trim(), tagIds });
    if (ok) {
      setText('');
      setTagIds([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="note-text" className="mb-1 block text-sm font-medium">
          Texte
        </label>
        <textarea
          id="note-text"
          rows={4}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Contenu de la note"
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        />
        {textError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{textError}</p>}
      </div>
      <div>
        <span className="mb-1 block text-sm font-medium">Tags</span>
        <TagPicker tags={tags} selected={tagIds} onChange={setTagIds} />
      </div>
      <Button type="submit" loading={loading}>
        {submitLabel}
      </Button>
    </form>
  );
}