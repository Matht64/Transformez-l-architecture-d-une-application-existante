import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import NoteCard from '../components/notes/NoteCard';
import NoteForm from '../components/notes/NoteForm';
import EmptyState from '../components/shared/EmptyState';
import ErrorAlert from '../components/shared/ErrorAlert';
import Select from '../components/shared/Select';
import Spinner from '../components/shared/Spinner';
import { selectNotesForTag } from '../selectors/noteSelectors';
import { useNotesStore } from '../store/notesStore';
import { useTagsStore } from '../store/tagsStore';

export default function NotesPage() {
  const notes = useNotesStore(useShallow((state) => selectNotesForTag(state)));
  const tagFilter = useNotesStore((state) => state.tagFilter);
  const setTagFilter = useNotesStore((state) => state.setTagFilter);
  const fetchNotes = useNotesStore((state) => state.fetchNotes);
  const createNote = useNotesStore((state) => state.createNote);
  const loading = useNotesStore((state) => state.loading);
  const error = useNotesStore((state) => state.error);
  const fieldErrors = useNotesStore((state) => state.fieldErrors);

  const tags = useTagsStore(useShallow((state) => state.tags));
  const fetchTags = useTagsStore((state) => state.fetchTags);

  useEffect(() => {
    fetchNotes();
    fetchTags();
  }, [fetchNotes, fetchTags]);

  const filterOptions = [
    { value: '', label: 'Tous les tags' },
    ...tags.map((tag) => ({ value: tag.id, label: tag.name })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Mes notes</h1>
        <Select
          aria-label="Filtrer par tag"
          value={tagFilter ?? ''}
          onChange={(event) => setTagFilter(event.target.value ? Number(event.target.value) : null)}
          options={filterOptions}
          className="w-48"
        />
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Nouvelle note</h2>
        <NoteForm
          submitLabel="Ajouter la note"
          onSubmit={createNote}
          loading={loading}
          fieldErrors={fieldErrors}
        />
      </section>

      {error && <ErrorAlert error={error} onDismiss={() => useNotesStore.setState({ error: null })} />}

      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">
          {tagFilter ? 'Notes du tag' : 'Toutes les notes'} ({notes.length})
        </h2>
        {loading && notes.length === 0 ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : notes.length === 0 ? (
          <EmptyState
            title="Aucune note"
            description={tagFilter ? 'Aucune note avec ce tag.' : 'Créez votre première note ci-dessus.'}
          />
        ) : (
          <ul className="space-y-3">
            {notes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}