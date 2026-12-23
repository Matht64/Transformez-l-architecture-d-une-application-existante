import { request } from './client';

// Endpoints /api/v1/notes/{id}/relationships (doc §3.b).
export const relationshipsService = {
  list: (noteId) => request(`/notes/${noteId}/relationships`),
  create: (noteId, relatedNoteId) =>
    request(`/notes/${noteId}/relationships`, { method: 'POST', body: { related_note_id: relatedNoteId } }),
  remove: (noteId, relationshipId) =>
    request(`/notes/${noteId}/relationships/${relationshipId}`, { method: 'DELETE' }),
};