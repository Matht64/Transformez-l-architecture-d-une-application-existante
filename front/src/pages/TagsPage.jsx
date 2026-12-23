import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import Button from '../components/shared/Button';
import ConfirmDialog from '../components/shared/ConfirmDialog';
import Input from '../components/shared/Input';
import TagForm from '../components/tags/TagForm';
import { firstFieldMessage } from '../lib/fieldErrors';
import { useTagsStore } from '../store/tagsStore';

export default function TagsPage() {
  const tags = useTagsStore(useShallow((state) => state.tags));
  const loading = useTagsStore((state) => state.loading);
  const error = useTagsStore((state) => state.error);
  const fieldErrors = useTagsStore((state) => state.fieldErrors);
  const fetchTags = useTagsStore((state) => state.fetchTags);
  const createTag = useTagsStore((state) => state.createTag);
  const updateTag = useTagsStore((state) => state.updateTag);
  const deleteTag = useTagsStore((state) => state.deleteTag);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [tagToDelete, setTagToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  const startEdit = (tag) => {
    setEditingId(tag.id);
    setEditName(tag.name);
  };

  const saveEdit = async (tag) => {
    const name = editName.trim();
    if (!name || name === tag.name) {
      setEditingId(null);
      return;
    }
    await updateTag(tag.id, name);
    setEditingId(null);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const ok = await deleteTag(tagToDelete.id);
    setDeleting(false);
    if (ok) setTagToDelete(null);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Tags</h1>

      <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Nouveau tag</h2>
        <TagForm onSubmit={createTag} loading={loading} error={error} fieldErrors={fieldErrors} />
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">
          Lexique ({tags.length})
        </h2>
        {tags.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Aucun tag. Créez le premier ci-dessus.</p>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {tags.map((tag) => (
              <li key={tag.id} className="flex items-center justify-between gap-3 py-2">
                {editingId === tag.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <Input
                      id={`edit-tag-${tag.id}`}
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      maxLength={50}
                      className="max-w-xs"
                      error={firstFieldMessage(fieldErrors, 'name')}
                    />
                    <Button loading={loading} onClick={() => saveEdit(tag)}>
                      Enregistrer
                    </Button>
                  </div>
                ) : (
                  <span className="text-sm">{tag.name}</span>
                )}
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    className="px-2 py-1 text-xs"
                    onClick={() => startEdit(tag)}
                    disabled={editingId === tag.id}
                  >
                    Renommer
                  </Button>
                  <Button variant="danger" className="px-2 py-1 text-xs" onClick={() => setTagToDelete(tag)}>
                    Supprimer
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={tagToDelete !== null}
        title="Supprimer le tag"
        message={`Le tag « ${tagToDelete?.name ?? ''} » sera retiré de toutes les notes qui l'utilisent (les notes sont conservées).`}
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setTagToDelete(null)}
      />
    </div>
  );
}