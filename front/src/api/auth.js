import { request } from './client';

// Endpoints /api/v1/auth (doc §3.b).
export const authService = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload, auth: false }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload, auth: false }),
  confirm: (password) => request('/auth/confirm', { method: 'POST', body: { password } }),
  resendVerification: () => request('/auth/resend-verification', { method: 'POST' }),
  verifyEmail: (id, hash) =>
    request(`/auth/verification/${encodeURIComponent(id)}/${encodeURIComponent(hash)}`),
};