import { create } from 'zustand';
import { notesService } from '../api/notes';
import { catchApiError } from './errors';

/**
 * useNotesStore — notes de l'utilisateur courant, filtre par tag, cache (doc §3.c).
 *
 * Cache : `notesLoaded` indique que la liste complète est à jour.
 * - fetchNotes() ne rappelle l'API que si le cache est invalide (ou force=true) ;
 * - toute mutation réussie invalide le cache et met à jour le state en local ;
 * - le filtre par tag est appliqué côté client (selectors/noteSelectors.js).
 */
export const useNotesStore = create((set, get) => ({
  notes: [],
  tagFilter: null,
  notesLoaded: false,
  loading: false,
  error: null,
  fieldErrors: null,

  setTagFilter: (tagId) => set({ tagFilter: tagId }),

  fetchNotes: async (force = false) => {
    if (get().notesLoaded && !force) return;
    set({ loading: true, error: null });
    try {
      const notes = await notesService.list();
      set({ notes, notesLoaded: true, loading: false });
    } catch (error) {
      catchApiError(set, error);
    }
  },

  /** Charge (ou rafraîchit) une note précise : upsert dans `notes`. */
  fetchNote: async (id) => {
    set({ loading: true, error: null });
    try {
      const note = await notesService.get(id);
      set((state) => ({
        notes: state.notes.some((n) => n.id === id)
          ? state.notes.map((n) => (n.id === id ? note : n))
          : [note, ...state.notes],
        notesLoaded: false,
        loading: false,
      }));
      return note;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  createNote: async (text, tagIds = []) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const note = await notesService.create({ text, tag_ids: tagIds });
      set((state) => ({ notes: [note, ...state.notes], notesLoaded: false, loading: false }));
      return note;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  updateNote: async (id, { text, tagIds = [] }) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const note = await notesService.update(id, { text, tag_ids: tagIds });
      set((state) => ({
        notes: state.notes.map((n) => (n.id === id ? { ...n, ...note } : n)),
        notesLoaded: false,
        loading: false,
      }));
      return note;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  deleteNote: async (id) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await notesService.remove(id);
      set((state) => ({
        notes: state.notes.filter((n) => n.id !== id),
        notesLoaded: false,
        loading: false,
      }));
      return true;
    } catch (error) {
      catchApiError(set, error);
      return false;
    }
  },
}));