import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Link } from 'react-router-dom';
import Button from '../shared/Button';
import ConfirmDialog from '../shared/ConfirmDialog';
import { selectRelatedNote } from '../../selectors/relationshipSelectors';
import { useNotesStore } from '../../store/notesStore';
import { useRelationshipsStore } from '../../store/relationshipsStore';

/** Liste des notes liées à la note courante + action « délier ». */
export default function RelationshipList({ noteId }) {
  const relationships = useRelationshipsStore((state) => state.relationships);
  const loading = useRelationshipsStore((state) => state.loading);
  const deleteRelationship = useRelationshipsStore((state) => state.deleteRelationship);
  const notes = useNotesStore(useShallow((state) => state.notes));
  const fetchNotes = useNotesStore((state) => state.fetchNotes);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // La note liée est d'abord lue dans le DTO (`related_note`),
  // sinon résolue dans la liste des notes du store.
  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const ok = await deleteRelationship(noteId, toDelete.id);
    setDeleting(false);
    if (ok) setToDelete(null);
  };

  if (relationships.length === 0) {
    return loading ? (
      <p className="text-sm text-gray-500 dark:text-gray-400">Chargement des relations…</p>
    ) : (
      <p className="text-sm text-gray-500 dark:text-gray-400">Aucune note liée pour l&apos;instant.</p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-gray-200 dark:divide-gray-800">
        {relationships.map((relationship) => {
          const related = relationship.related_note ?? selectRelatedNote({ notes }, relationship);
          return (
            <li key={relationship.id} className="flex items-center justify-between gap-3 py-2">
              {related ? (
                <Link to={`/notes/${related.id}`} className="line-clamp-1 text-sm hover:underline">
                  {related.text}
                </Link>
              ) : (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Note n°{relationship.related_note_id}
                </span>
              )}
              <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => setToDelete(relationship)}>
                Délier
              </Button>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={toDelete !== null}
        title="Délier les notes"
        message="Le lien sera supprimé ; aucune des deux notes ne sera supprimée."
        confirmLabel="Délier"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}