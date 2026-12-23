import { create } from 'zustand';
import { tagsService } from '../api/tags';
import { catchApiError } from './errors';
import { useNotesStore } from './notesStore';

/**
 * useTagsStore — lexique global des tags (doc §3.c).
 *
 * Un renommage / une suppression de tag rend les notes embarquées périmées →
 * invalidation du cache du useNotesStore.
 */
export const useTagsStore = create((set, get) => ({
  tags: [],
  tagsLoaded: false,
  loading: false,
  error: null,
  fieldErrors: null,

  fetchTags: async (force = false) => {
    if (get().tagsLoaded && !force) return;
    set({ loading: true, error: null });
    try {
      const tags = await tagsService.list();
      set({ tags, tagsLoaded: true, loading: false });
    } catch (error) {
      catchApiError(set, error);
    }
  },

  createTag: async (name) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const tag = await tagsService.create(name);
      set((state) => ({
        tags: [...state.tags, tag].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
        loading: false,
      }));
      return tag;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  updateTag: async (id, name) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const tag = await tagsService.update(id, name);
      set((state) => ({
        tags: state.tags.map((t) => (t.id === id ? tag : t)).sort((a, b) => a.name.localeCompare(b.name, 'fr')),
        loading: false,
      }));
      useNotesStore.setState({ notesLoaded: false });
      return tag;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  deleteTag: async (id) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await tagsService.remove(id);
      set((state) => ({ tags: state.tags.filter((t) => t.id !== id), loading: false }));
      useNotesStore.setState({ notesLoaded: false });
      return true;
    } catch (error) {
      catchApiError(set, error);
      return false;
    }
  },
}));