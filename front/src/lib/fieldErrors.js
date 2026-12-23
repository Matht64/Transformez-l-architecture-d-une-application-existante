// 422 : l'enveloppe renvoie data = { champ: ["message", ...] }.

/** Premier message d'erreur d'un champ, ou null. */
export function firstFieldMessage(fieldErrors, field) {
  const messages = fieldErrors?.[field];
  return Array.isArray(messages) && messages.length > 0 ? messages[0] : null;
}