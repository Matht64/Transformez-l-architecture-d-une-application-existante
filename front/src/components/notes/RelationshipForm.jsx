import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import Button from '../shared/Button';
import ErrorAlert from '../shared/ErrorAlert';
import Select from '../shared/Select';
import { firstFieldMessage } from '../../lib/fieldErrors';
import { selectRelatedNoteIds } from '../../selectors/relationshipSelectors';
import { useNotesStore } from '../../store/notesStore';
import { useRelationshipsStore } from '../../store/relationshipsStore';

/** Crée une relation entre la note courante et l'une des notes du user. */
export default function RelationshipForm({ noteId }) {
  const [relatedNoteId, setRelatedNoteId] = useState('');
  const notes = useNotesStore(useShallow((state) => state.notes));
  const fetchNotes = useNotesStore((state) => state.fetchNotes);
  const relationships = useRelationshipsStore((state) => state.relationships);
  const createRelationship = useRelationshipsStore((state) => state.createRelationship);
  const loading = useRelationshipsStore((state) => state.loading);
  const error = useRelationshipsStore((state) => state.error);
  const fieldErrors = useRelationshipsStore((state) => state.fieldErrors);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const relatedIds = selectRelatedNoteIds({ relationships });
  const candidates = notes
    .filter((note) => note.id !== noteId && !relatedIds.includes(note.id))
    .map((note) => ({ value: note.id, label: note.text.slice(0, 60) || `Note n°${note.id}` }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!relatedNoteId) return;
    await createRelationship(noteId, Number(relatedNoteId));
    setRelatedNoteId('');
  };

  if (candidates.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Aucune autre note à relier.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Select
        id="related-note"
        label="Note à relier"
        value={relatedNoteId}
        onChange={(event) => setRelatedNoteId(event.target.value)}
        options={[{ value: '', label: '— Choisir une note —' }, ...candidates]}
        error={firstFieldMessage(fieldErrors, 'related_note_id')}
      />
      <ErrorAlert error={error} />
      <Button type="submit" loading={loading}>
        Relier les notes
      </Button>
    </form>
  );
}