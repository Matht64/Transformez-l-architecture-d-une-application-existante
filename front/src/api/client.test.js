import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request } from './client';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);

function jsonResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  localStorage.clear();
});

describe('api client', () => {
  it("renvoie le data de l'enveloppe en succès", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { status: 'success', message: 'Note récupérée avec succès', data: { id: 1 } }),
    );
    const data = await request('/notes/1');
    expect(data).toEqual({ id: 1 });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/notes/1',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it("ajoute l'en-tête Bearer quand un token est présent", async () => {
    localStorage.setItem('renote_token', '1|abc');
    fetchMock.mockResolvedValue(jsonResponse(200, { status: 'success', message: 'ok', data: null }));
    await request('/notes');
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.Authorization).toBe('Bearer 1|abc');
    expect(init.headers.Accept).toBe('application/json');
  });

  it('série le corps en JSON avec le bon en-tête', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { status: 'success', message: 'ok', data: { id: 2 } }));
    await request('/notes', { method: 'POST', body: { text: 'hello' } });
    const init = fetchMock.mock.calls[0][1];
    expect(init.body).toBe(JSON.stringify({ text: 'hello' }));
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it("lève une ApiError avec le message de l'enveloppe", async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { status: 'error', message: 'Note introuvable', data: null }));
    let error;
    try {
      await request('/notes/999');
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
    expect(error.message).toBe('Note introuvable');
    expect(error.fields).toBeNull();
  });

  it('expose les erreurs par champ en 422', async () => {
    const fields = { text: ['Le texte est obligatoire.'] };
    fetchMock.mockResolvedValue(
      jsonResponse(422, { status: 'error', message: 'Les données fournies sont invalides', data: fields }),
    );
    let error;
    try {
      await request('/notes', { method: 'POST', body: {} });
    } catch (e) {
      error = e;
    }
    expect(error.status).toBe(422);
    expect(error.fields).toEqual(fields);
  });

  it('lève une ApiError si le serveur est injoignable', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    let error;
    try {
      await request('/notes');
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
  });

  it("n'ajoute pas d'en-tête Authorization sans token", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { status: 'success', message: 'ok', data: null }));
    await request('/auth/me');
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.Authorization).toBeUndefined();
  });
});