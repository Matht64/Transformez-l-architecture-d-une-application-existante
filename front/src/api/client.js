// Seule couche qui envoie les requêtes HTTP (fetch, doc §3.a.2).
//
// - base URL relative `/api/v1` (dev : proxy Vite vers http://localhost:8000) ;
// - injecte le token Bearer (localStorage) quand il existe ;
// - lit l'enveloppe `{ status, message, data }` ;
// - lève `ApiError { status, message, fields }` en cas d'échec :
//   - 422 → `fields` = erreurs par champ (data de l'enveloppe) ;
//   - autres → `message` = message de l'enveloppe (ou générique).

import { getStoredToken } from '../lib/token';

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export class ApiError extends Error {
  constructor({ status, message, fields = null }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

/**
 * Envoie une requête JSON vers l'API et retourne le `data` de l'enveloppe.
 *
 * @param {string} path            chemin relatif (ex. `/notes/1`)
 * @param {object} options         { method, body, auth }
 * @returns {Promise<any>}         data de l'enveloppe
 * @throws {ApiError}
 */
export async function request(path, { method = 'GET', body = undefined, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (auth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError({ status: 0, message: 'Serveur injoignable. Vérifiez la connexion au back-end.' });
  }

  let envelope = null;
  try {
    envelope = await response.json();
  } catch {
    // Réponse sans corps JSON : l'handler Laravel renvoie toujours l'enveloppe,
    // on bascule donc sur un message générique.
  }

  if (response.ok && envelope && envelope.status === 'success') {
    return envelope.data;
  }

  throw new ApiError({
    status: response.status,
    message: envelope?.message || `Erreur HTTP ${response.status}`,
    fields:
      response.status === 422 && envelope?.data && typeof envelope.data === 'object' ? envelope.data : null,
  });
}