import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { tagsService } from '../api/tags';
import { useNotesStore } from './notesStore';
import { useTagsStore } from './tagsStore';

vi.mock('../api/tags');

beforeEach(() => {
  vi.clearAllMocks();
  useTagsStore.setState({ tags: [], tagsLoaded: false, loading: false, error: null, fieldErrors: null });
  useNotesStore.setState({ notesLoaded: true });
});

describe('useTagsStore', () => {
  it('fetchTags charge le lexique et marque le cache à jour', async () => {
    tagsService.list.mockResolvedValue([{ id: 1, name: 'Développement' }]);
    await useTagsStore.getState().fetchTags();
    expect(tagsService.list).toHaveBeenCalledTimes(1);
    const state = useTagsStore.getState();
    expect(state.tags).toHaveLength(1);
    expect(state.tagsLoaded).toBe(true);
  });

  it('fetchTags réutilise le cache s\'il est à jour', async () => {
    tagsService.list.mockResolvedValue([]);
    const { fetchTags } = useTagsStore.getState();
    await fetchTags();
    await fetchTags();
    expect(tagsService.list).toHaveBeenCalledTimes(1);
  });

  it('createTag ajoute le tag en conservant le tri par nom', async () => {
    useTagsStore.setState({ tags: [{ id: 2, name: 'Zèbre' }] });
    tagsService.create.mockResolvedValue({ id: 1, name: 'Alpha' });
    const tag = await useTagsStore.getState().createTag('Alpha');
    expect(tag).toMatchObject({ id: 1, name: 'Alpha' });
    expect(useTagsStore.getState().tags.map((t) => t.name)).toEqual(['Alpha', 'Zèbre']);
  });

  it('createTag 409 expose le message du doublon', async () => {
    tagsService.create.mockRejectedValue(
      new ApiError({ status: 409, message: 'Un tag portant ce nom existe déjà' }),
    );
    const tag = await useTagsStore.getState().createTag('Développement');
    expect(tag).toBeNull();
    expect(useTagsStore.getState().error).toBe('Un tag portant ce nom existe déjà');
    expect(useTagsStore.getState().fieldErrors).toBeNull();
  });

  it('createTag 422 expose les erreurs par champ', async () => {
    tagsService.create.mockRejectedValue(
      new ApiError({
        status: 422,
        message: 'Les données fournies sont invalides',
        fields: { name: ['Le nom est obligatoire.'] },
      }),
    );
    const tag = await useTagsStore.getState().createTag('');
    expect(tag).toBeNull();
    expect(useTagsStore.getState().fieldErrors).toEqual({ name: ['Le nom est obligatoire.'] });
  });

  it('updateTag remplace le tag et invalide le cache des notes', async () => {
    useTagsStore.setState({ tags: [{ id: 1, name: 'Dév' }] });
    tagsService.update.mockResolvedValue({ id: 1, name: 'Développement' });
    const tag = await useTagsStore.getState().updateTag(1, 'Développement');
    expect(tag.name).toBe('Développement');
    expect(useTagsStore.getState().tags[0].name).toBe('Développement');
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });

  it('deleteTag retire le tag et invalide le cache des notes', async () => {
    useTagsStore.setState({ tags: [{ id: 1, name: 'Dév' }] });
    tagsService.remove.mockResolvedValue(null);
    const ok = await useTagsStore.getState().deleteTag(1);
    expect(ok).toBe(true);
    expect(useTagsStore.getState().tags).toEqual([]);
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });
});