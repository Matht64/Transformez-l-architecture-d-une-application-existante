import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { notesService } from '../api/notes';
import { useAuthStore } from './authStore';
import { useNotesStore } from './notesStore';

vi.mock('../api/notes');

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useNotesStore.setState({
    notes: [],
    tagFilter: null,
    notesLoaded: false,
    loading: false,
    error: null,
    fieldErrors: null,
  });
  useAuthStore.setState({ user: null, token: '1|token', loading: false, error: null, fieldErrors: null });
});

describe('useNotesStore', () => {
  it('fetchNotes charge la liste et marque le cache à jour', async () => {
    notesService.list.mockResolvedValue([{ id: 1, text: 'a', tags: [] }]);
    await useNotesStore.getState().fetchNotes();
    expect(notesService.list).toHaveBeenCalledTimes(1);
    const state = useNotesStore.getState();
    expect(state.notes).toHaveLength(1);
    expect(state.notesLoaded).toBe(true);
    expect(state.loading).toBe(false);
  });

  it('fetchNotes réutilise le cache s\'il est à jour', async () => {
    notesService.list.mockResolvedValue([]);
    const { fetchNotes } = useNotesStore.getState();
    await fetchNotes();
    await fetchNotes();
    expect(notesService.list).toHaveBeenCalledTimes(1);
  });

  it('fetchNotes refait l\'appel quand force=true', async () => {
    notesService.list.mockResolvedValue([]);
    const { fetchNotes } = useNotesStore.getState();
    await fetchNotes();
    await fetchNotes(true);
    expect(notesService.list).toHaveBeenCalledTimes(2);
  });

  it('fetchNote insère une note absente de la liste (upsert)', async () => {
    notesService.get.mockResolvedValue({ id: 9, text: 'detail', tags: [] });
    const note = await useNotesStore.getState().fetchNote(9);
    expect(note).toMatchObject({ id: 9 });
    expect(useNotesStore.getState().notes[0].id).toBe(9);
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });

  it('createNote ajoute la note en tête et invalide le cache', async () => {
    useNotesStore.setState({ notes: [{ id: 1, text: 'a', tags: [] }], notesLoaded: true });
    const created = { id: 2, text: 'b', tags: [] };
    notesService.create.mockResolvedValue(created);
    const note = await useNotesStore.getState().createNote('b', [3]);
    expect(notesService.create).toHaveBeenCalledWith({ text: 'b', tag_ids: [3] });
    expect(note).toEqual(created);
    expect(useNotesStore.getState().notes[0]).toEqual(created);
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });

  it('createNote expose les erreurs par champ en 422', async () => {
    notesService.create.mockRejectedValue(
      new ApiError({
        status: 422,
        message: 'Les données fournies sont invalides',
        fields: { text: ['Le texte est obligatoire.'] },
      }),
    );
    const note = await useNotesStore.getState().createNote('', []);
    expect(note).toBeNull();
    expect(useNotesStore.getState().fieldErrors).toEqual({ text: ['Le texte est obligatoire.'] });
    expect(useNotesStore.getState().error).toBeNull();
    expect(useNotesStore.getState().loading).toBe(false);
  });

  it('createNote purge la session sur 401', async () => {
    localStorage.setItem('renote_token', '1|token');
    useAuthStore.setState({ token: '1|token', user: { id: 1 } });
    notesService.create.mockRejectedValue(new ApiError({ status: 401, message: 'Non authentifié' }));
    const note = await useNotesStore.getState().createNote('x', []);
    expect(note).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
    expect(localStorage.getItem('renote_token')).toBeNull();
  });

  it('updateNote remplace la note dans la liste', async () => {
    useNotesStore.setState({ notes: [{ id: 1, text: 'ancien', tags: [] }], notesLoaded: true });
    notesService.update.mockResolvedValue({ id: 1, text: 'nouveau', tags: [] });
    const note = await useNotesStore.getState().updateNote(1, { text: 'nouveau', tagIds: [] });
    expect(note.text).toBe('nouveau');
    expect(useNotesStore.getState().notes[0].text).toBe('nouveau');
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });

  it('deleteNote retire la note de la liste', async () => {
    useNotesStore.setState({ notes: [{ id: 1 }, { id: 2 }], notesLoaded: true });
    notesService.remove.mockResolvedValue(null);
    const ok = await useNotesStore.getState().deleteNote(1);
    expect(ok).toBe(true);
    expect(useNotesStore.getState().notes.map((n) => n.id)).toEqual([2]);
    expect(useNotesStore.getState().notesLoaded).toBe(false);
  });

  it('deleteNote expose l\'erreur globale si le serveur refuse (403)', async () => {
    useNotesStore.setState({ notes: [{ id: 1 }] });
    notesService.remove.mockRejectedValue(
      new ApiError({ status: 403, message: 'Cette ressource n\'appartient pas à votre compte' }),
    );
    const ok = await useNotesStore.getState().deleteNote(1);
    expect(ok).toBe(false);
    expect(useNotesStore.getState().error).toBe("Cette ressource n'appartient pas à votre compte");
  });

  it('setTagFilter change le filtre par tag', () => {
    useNotesStore.getState().setTagFilter(5);
    expect(useNotesStore.getState().tagFilter).toBe(5);
    useNotesStore.getState().setTagFilter(null);
    expect(useNotesStore.getState().tagFilter).toBeNull();
  });
});