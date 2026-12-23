// Selecteurs pures sur le state du useNotesStore (testables sans store ni React).

export function selectNotes(state) {
  return state.notes;
}

/** Notes filtrées par le tag courant — filtre client (doc §3.c, ADR 0010). */
export function selectNotesForTag(state) {
  const { notes, tagFilter } = state;
  if (tagFilter == null) return notes;
  return notes.filter((note) => (note.tags ?? []).some((tag) => tag.id === tagFilter));
}

export function selectNoteById(state, id) {
  return state.notes.find((note) => note.id === id) ?? null;
}