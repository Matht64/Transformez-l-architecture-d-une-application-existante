import { request } from './client';

// Endpoints /api/v1/notes (doc §3.b).
// Le web charge la liste complète : le filtre par tag est appliqué côté client
// (src/selectors/noteSelectors.js) — le paramètre `?tag_id=` reste disponible
// pour les autres clients (ADR 0010).
export const notesService = {
  list: () => request('/notes'),
  get: (id) => request(`/notes/${id}`),
  create: (payload) => request('/notes', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/notes/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => request(`/notes/${id}`, { method: 'DELETE' }),
};