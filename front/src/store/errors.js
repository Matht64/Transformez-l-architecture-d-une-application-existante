// Effet transversal : mapping centralisé des erreurs d'API vers le state
// (doc §3.c « gestion centralisée des erreurs »).
//
// - 422 → fieldErrors (erreurs par champ de l'enveloppe) ;
// - 401 → purge de la session ; AuthGuard redirige ensuite vers /login
//   (le store ne navigue pas : il reste sans dépendance routeur/DOM) ;
// - autres → error (message de l'enveloppe).

import { useAuthStore } from './authStore';

/** Slice de state `{ loading, error, fieldErrors }` associée à une ApiError. */
export function errorToStateSlice(error) {
  if (error.status === 422) {
    return { loading: false, error: null, fieldErrors: error.fields };
  }
  return { loading: false, error: error.message, fieldErrors: null };
}

/** 401 : purge le store auth et le token. */
export function handleUnauthorized() {
  useAuthStore.getState().purgeSession();
}

/**
 * Point d'entrée des actions asynchrones : traite l'erreur d'un appel API
 * et écrit le state correspondant dans le store appelant.
 *
 * @param {(partial: object) => void} set  le `set` du store appelant
 * @param {import('../api/client').ApiError} error
 */
export function catchApiError(set, error) {
  if (error.status === 401) {
    handleUnauthorized();
    set({ loading: false });
  } else {
    set(errorToStateSlice(error));
  }
}