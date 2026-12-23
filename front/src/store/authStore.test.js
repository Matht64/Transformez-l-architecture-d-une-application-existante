import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from './authStore';

vi.mock('../api/auth');
vi.mock('../api/settings');
import { ApiError } from '../api/client';
import { authService } from '../api/auth';
import { settingsService } from '../api/settings';

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useAuthStore.setState({ user: null, token: null, loading: false, error: null, fieldErrors: null });
});

describe('useAuthStore', () => {
  it('login conserve le token et l\'utilisateur', async () => {
    authService.login.mockResolvedValue({
      user: { id: 1, name: 'Ada', email: 'ada@mail.com' },
      token: '1|abc',
    });
    const ok = await useAuthStore.getState().login('ada@mail.com', 'S3cret!pass');
    expect(ok).toBe(true);
    expect(useAuthStore.getState().user).toMatchObject({ id: 1, name: 'Ada' });
    expect(useAuthStore.getState().token).toBe('1|abc');
    expect(localStorage.getItem('renote_token')).toBe('1|abc');
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it('login en échec 422 expose les erreurs par champ', async () => {
    authService.login.mockRejectedValue(
      new ApiError({
        status: 422,
        message: 'Les données fournies sont invalides',
        fields: { email: ['Ceci n\'est pas une adresse email valide.'] },
      }),
    );
    const ok = await useAuthStore.getState().login('invalide', 'x');
    expect(ok).toBe(false);
    expect(useAuthStore.getState().fieldErrors).toEqual({
      email: ['Ceci n\'est pas une adresse email valide.'],
    });
    expect(useAuthStore.getState().error).toBeNull();
  });

  it('purgeSession efface le token et l\'utilisateur', () => {
    localStorage.setItem('renote_token', '1|abc');
    useAuthStore.setState({ user: { id: 1 }, token: '1|abc' });
    useAuthStore.getState().purgeSession();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
    expect(localStorage.getItem('renote_token')).toBeNull();
  });

  it('fetchMe purge la session sur 401', async () => {
    localStorage.setItem('renote_token', '1|abc');
    useAuthStore.setState({ token: '1|abc' });
    authService.me.mockRejectedValue(new ApiError({ status: 401, message: 'Non authentifié' }));
    await useAuthStore.getState().fetchMe();
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it('fetchMe conserve l\'utilisateur sur 200', async () => {
    useAuthStore.setState({ token: '1|abc' });
    authService.me.mockResolvedValue({ id: 1, name: 'Ada', email: 'ada@mail.com' });
    await useAuthStore.getState().fetchMe();
    expect(useAuthStore.getState().user).toMatchObject({ id: 1, name: 'Ada' });
  });

  it('register sans token dans la réponse ne s\'auto-connecte pas', async () => {
    authService.register.mockResolvedValue({ user: { id: 2, name: 'N', email: 'n@mail.com' } });
    const result = await useAuthStore.getState().register('N', 'n@mail.com', 'S3cret!pass');
    expect(result).toEqual({ ok: true, logged: false });
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it('register avec token auto-connecte', async () => {
    authService.register.mockResolvedValue({ user: { id: 3 }, token: '2|xyz' });
    const result = await useAuthStore.getState().register('N', 'n@mail.com', 'S3cret!pass');
    expect(result).toEqual({ ok: true, logged: true });
    expect(useAuthStore.getState().token).toBe('2|xyz');
    expect(localStorage.getItem('renote_token')).toBe('2|xyz');
  });

  it('register 409 expose le message du doublon (email existant)', async () => {
    authService.register.mockRejectedValue(
      new ApiError({ status: 409, message: 'Un compte existe déjà avec cet email' }),
    );
    const result = await useAuthStore.getState().register('N', 'n@mail.com', 'S3cret!pass');
    expect(result).toEqual({ ok: false });
    expect(useAuthStore.getState().error).toBe('Un compte existe déjà avec cet email');
  });

  it('updateProfile met à jour l\'utilisateur courant', async () => {
    useAuthStore.setState({ user: { id: 1, name: 'Ada', email: 'ada@mail.com' } });
    settingsService.updateProfile.mockResolvedValue({ id: 1, name: 'Adèle', email: 'adele@mail.com' });
    const ok = await useAuthStore.getState().updateProfile({ name: 'Adèle', email: 'adele@mail.com' });
    expect(ok).toBe(true);
    expect(useAuthStore.getState().user.name).toBe('Adèle');
    expect(useAuthStore.getState().user.email).toBe('adele@mail.com');
  });

  it('logout purge la session même si l\'API échoue', async () => {
    useAuthStore.setState({ token: '1|abc', user: { id: 1 } });
    localStorage.setItem('renote_token', '1|abc');
    authService.logout.mockRejectedValue(new ApiError({ status: 401, message: 'Non authentifié' }));
    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().token).toBeNull();
    expect(localStorage.getItem('renote_token')).toBeNull();
  });

  it('deleteAccount purge la session en cas de succès', async () => {
    useAuthStore.setState({ token: '1|abc', user: { id: 1 } });
    localStorage.setItem('renote_token', '1|abc');
    settingsService.deleteAccount.mockResolvedValue(null);
    const ok = await useAuthStore.getState().deleteAccount('S3cret!pass');
    expect(ok).toBe(true);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });
});