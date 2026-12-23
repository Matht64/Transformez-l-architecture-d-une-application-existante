import { describe, expect, it } from 'vitest';
import { selectRelatedNote, selectRelatedNoteIds } from './relationshipSelectors';

describe('relationshipSelectors', () => {
  it('résout la note liée via l\'embedding du DTO', () => {
    const relatedNote = { id: 2, text: 'b', tags: [] };
    const relationship = { id: 1, note_id: 1, related_note_id: 2, related_note: relatedNote };
    expect(selectRelatedNote({ notes: [] }, relationship)).toBe(relatedNote);
  });

  it("résout la note liée via le state du useNotesStore (fallback)", () => {
    const note = { id: 2, text: 'b', tags: [] };
    const relationship = { id: 1, note_id: 1, related_note_id: 2 };
    expect(selectRelatedNote({ notes: [note] }, relationship)).toBe(note);
  });

  it('retourne null si la note liée est inconnue', () => {
    expect(selectRelatedNote({ notes: [] }, { related_note_id: 9 })).toBeNull();
  });

  it('liste les ids des notes liées', () => {
    const state = { relationships: [{ related_note_id: 2 }, { related_note_id: 3 }] };
    expect(selectRelatedNoteIds(state)).toEqual([2, 3]);
  });
});