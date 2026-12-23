import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import NoteForm from '../components/notes/NoteForm';
import RelationshipForm from '../components/notes/RelationshipForm';
import RelationshipList from '../components/notes/RelationshipList';
import Button from '../components/shared/Button';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import ErrorAlert from '../components/shared/ErrorAlert';
import Spinner from '../components/shared/Spinner';
import TagChip from '../components/shared/TagChip';
import { useNotesStore } from '../store/notesStore';
import { useRelationshipsStore } from '../store/relationshipsStore';

export default function NoteDetailPage() {
  const { id } = useParams();
  const noteId = Number(id);
  const navigate = useNavigate();

  const note = useNotesStore((state) => state.notes.find((n) => n.id === noteId) ?? null);
  const fetchNote = useNotesStore((state) => state.fetchNote);
  const updateNote = useNotesStore((state) => state.updateNote);
  const deleteNote = useNotesStore((state) => state.deleteNote);
  const loading = useNotesStore((state) => state.loading);
  const error = useNotesStore((state) => state.error);
  const fieldErrors = useNotesStore((state) => state.fieldErrors);

  const fetchRelationships = useRelationshipsStore((state) => state.fetchRelationships);

  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchNote(noteId);
  }, [noteId, fetchNote]);

  useEffect(() => {
    if (note) fetchRelationships(noteId);
  }, [note, noteId, fetchRelationships]);

  const handleEdit = async ({ text, tagIds }) => {
    const updated = await updateNote(noteId, { text, tagIds });
    if (updated) setEditing(false);
    return Boolean(updated);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const ok = await deleteNote(noteId);
    setDeleting(false);
    if (ok) navigate('/notes');
  };

  if (!note && loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="space-y-4">
        <ErrorAlert error="Note introuvable (ou accès refusé)." />
        <Link to="/notes" className="text-sm text-blue-600 hover:underline">
          &larr; Retour aux notes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/notes" className="text-sm text-blue-600 hover:underline">
          &larr; Retour aux notes
        </Link>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setEditing((value) => !value)}>
            {editing ? 'Annuler' : 'Modifier'}
          </Button>
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            Supprimer
          </Button>
        </div>
      </div>

      <article className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        {editing ? (
          <NoteForm
            initialText={note.text}
            initialTagIds={(note.tags ?? []).map((tag) => tag.id)}
            submitLabel="Enregistrer"
            onSubmit={handleEdit}
            loading={loading}
            fieldErrors={fieldErrors}
          />
        ) : (
          <>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{note.text}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(note.tags ?? []).map((tag) => (
                <TagChip key={tag.id} name={tag.name} />
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
              Créée le {new Date(note.created_at).toLocaleString('fr-FR')} · Modifiée le{' '}
              {new Date(note.updated_at).toLocaleString('fr-FR')}
            </p>
          </>
        )}
      </article>

      {error && <ErrorAlert error={error} onDismiss={() => useNotesStore.setState({ error: null })} />}

      <section className="rounded-lg border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Notes liées</h2>
        <RelationshipList noteId={noteId} />
        <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
          <RelationshipForm noteId={noteId} />
        </div>
      </section>

      <ConfirmDialog
        open={confirmingDelete}
        title="Supprimer la note"
        message="La note et ses liens (tags, relations) seront supprimés. Cette action est définitive."
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </div>
  );
}