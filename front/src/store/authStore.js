import { create } from 'zustand';
import { authService } from '../api/auth';
import { settingsService } from '../api/settings';
import { clearStoredToken, getStoredToken, storeToken } from '../lib/token';

/**
 * useAuthStore — utilisateur, token, actions auth + settings (doc §3.c).
 *
 * Le 401 est géré en interne (purge de la session) : la redirection vers
 * /login est assurée par AuthGuard qui observe token/user (ADR 0010).
 */
function toErrorState(error) {
  return error.status === 422
    ? { loading: false, error: null, fieldErrors: error.fields }
    : { loading: false, error: error.message, fieldErrors: null };
}

export const useAuthStore = create((set, get) => ({
  user: null,
  token: getStoredToken(),
  loading: false,
  error: null,
  fieldErrors: null,

  /** Purge la session (appelé sur 401, logout et deleteAccount). */
  purgeSession: () => {
    clearStoredToken();
    set({ user: null, token: null, loading: false, error: null, fieldErrors: null });
  },

  fetchMe: async () => {
    if (!get().token) return;
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const user = await authService.me();
      set({ user, loading: false });
    } catch (error) {
      if (error.status === 401) {
        get().purgeSession();
      } else {
        set(toErrorState(error));
      }
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const { user, token } = await authService.login({ email, password });
      storeToken(token);
      set({ user, token, loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  /**
   * Retourne { ok, logged } : `logged` est vrai si la réponse contient un
   * token (auto-login) ; sinon le composant redirige vers /login (ADR 0010).
   */
  register: async (name, email, password) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const data = await authService.register({ name, email, password });
      if (data?.token) {
        storeToken(data.token);
        set({ token: data.token, user: data.user ?? null, loading: false });
        return { ok: true, logged: true };
      }
      set({ loading: false });
      return { ok: true, logged: false };
    } catch (error) {
      set(toErrorState(error));
      return { ok: false };
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } catch {
      // Le token peut déjà être invalide : on purge de toute façon.
    }
    get().purgeSession();
  },

  forgotPassword: async (email) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await authService.forgotPassword(email);
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  resetPassword: async (token, email, password) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await authService.resetPassword({ token, email, password });
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  resendVerification: async () => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await authService.resendVerification();
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  verifyEmail: async (id, hash) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await authService.verifyEmail(id, hash);
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  confirmPassword: async (password) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await authService.confirm(password);
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  // ---- Settings (compte, doc §3.b) ----

  updateProfile: async (payload) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      const user = await settingsService.updateProfile(payload);
      set((state) => ({ user: { ...state.user, ...user }, loading: false }));
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  updatePassword: async (payload) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await settingsService.updatePassword(payload);
      set({ loading: false });
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },

  deleteAccount: async (password) => {
    set({ loading: true, error: null, fieldErrors: null });
    try {
      await settingsService.deleteAccount(password);
      get().purgeSession();
      return true;
    } catch (error) {
      set(toErrorState(error));
      return false;
    }
  },
}));