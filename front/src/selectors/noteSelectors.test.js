import { describe, expect, it } from 'vitest';
import { selectNoteById, selectNotes, selectNotesForTag } from './noteSelectors';

const note1 = { id: 1, text: 'a', tags: [{ id: 10, name: 'Dev' }] };
const note2 = { id: 2, text: 'b', tags: [{ id: 20, name: 'Perso' }] };
const note3 = { id: 3, text: 'c', tags: [{ id: 10, name: 'Dev' }, { id: 30, name: 'Urgent' }] };

describe('noteSelectors', () => {
  it('selectNotes retourne la liste brute', () => {
    expect(selectNotes({ notes: [note1] })).toEqual([note1]);
  });

  it('selectNotesForTag retourne toutes les notes sans filtre', () => {
    expect(selectNotesForTag({ notes: [note1, note2], tagFilter: null })).toEqual([note1, note2]);
  });

  it('selectNotesForTag filtre par tag', () => {
    expect(selectNotesForTag({ notes: [note1, note2, note3], tagFilter: 10 })).toEqual([note1, note3]);
    expect(selectNotesForTag({ notes: [note1, note2], tagFilter: 20 })).toEqual([note2]);
  });

  it('selectNoteById retrouve la note ou null', () => {
    expect(selectNoteById({ notes: [note1, note2] }, 2)).toBe(note2);
    expect(selectNoteById({ notes: [note1] }, 99)).toBeNull();
  });
});