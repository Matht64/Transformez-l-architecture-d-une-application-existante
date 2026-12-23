import { selectNoteById } from './noteSelectors';

// Selecteurs pures sur le state du useRelationshipsStore.

/**
 * Résout la note liée d'une relation : l'embedding `related_note` du DTO
 * (ADR 0007) d'abord, sinon la note dans le state du useNotesStore.
 */
export function selectRelatedNote(notesState, relationship) {
  if (relationship.related_note) return relationship.related_note;
  return selectNoteById(notesState, relationship.related_note_id);
}

/** Ids des notes déjà reliées à la note courante. */
export function selectRelatedNoteIds(relationshipsState) {
  return relationshipsState.relationships.map((relationship) => relationship.related_note_id);
}