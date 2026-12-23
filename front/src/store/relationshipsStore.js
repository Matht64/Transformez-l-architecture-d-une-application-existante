import { create } from 'zustand';
import { relationshipsService } from '../api/relationships';
import { catchApiError } from './errors';

/**
 * useRelationshipsStore — relations de la note courante (doc §3.c).
 *
 * État éphémère par note : `currentNoteId` change → rechargement ; pas de
 * cache global des relations.
 */
export const useRelationshipsStore = create((set, get) => ({
  relationships: [],
  currentNoteId: null,
  relationshipsLoaded: false,
  loading: false,
  error: null,
  fieldErrors: null,

  fetchRelationships: async (noteId) => {
    if (get().currentNoteId === noteId && get().relationshipsLoaded) return;
    set({ currentNoteId: noteId, loading: true, error: null });
    try {
      const relationships = await relationshipsService.list(noteId);
      set({ relationships, relationshipsLoaded: true, loading: false });
    } catch (error) {
      catchApiError(set, error);
    }
  },

  createRelationship: async (noteId, relatedNoteId) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const relationship = await relationshipsService.create(noteId, relatedNoteId);
      set((state) => ({
        relationships: [...state.relationships, relationship],
        relationshipsLoaded: false,
        loading: false,
      }));
      return relationship;
    } catch (error) {
      catchApiError(set, error);
      return null;
    }
  },

  deleteRelationship: async (noteId, relationshipId) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await relationshipsService.remove(noteId, relationshipId);
      set((state) => ({
        relationships: state.relationships.filter((r) => r.id !== relationshipId),
        relationshipsLoaded: false,
        loading: false,
      }));
      return true;
    } catch (error) {
      catchApiError(set, error);
      return false;
    }
  },
}));