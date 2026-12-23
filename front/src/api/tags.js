import { request } from './client';

// Endpoints /api/v1/tags — lexique global (doc §3.b).
export const tagsService = {
  list: () => request('/tags'),
  get: (id) => request(`/tags/${id}`),
  create: (name) => request('/tags', { method: 'POST', body: { name } }),
  update: (id, name) => request(`/tags/${id}`, { method: 'PUT', body: { name } }),
  remove: (id) => request(`/tags/${id}`, { method: 'DELETE' }),
};