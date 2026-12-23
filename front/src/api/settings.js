import { request } from './client';

// Endpoints /api/v1/settings — compte (doc §3.b).
export const settingsService = {
  updateProfile: (payload) => request('/settings/profile', { method: 'PATCH', body: payload }),
  updatePassword: (payload) => request('/settings/password', { method: 'PUT', body: payload }),
  deleteAccount: (password) => request('/settings/account', { method: 'DELETE', body: { password } }),
};