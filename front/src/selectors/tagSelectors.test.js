import { describe, expect, it } from 'vitest';
import { selectTagById, selectTagNames, selectTags } from './tagSelectors';

const tags = [
  { id: 1, name: 'Développement' },
  { id: 2, name: 'Perso' },
];

describe('tagSelectors', () => {
  it('selectTags retourne le lexique', () => {
    expect(selectTags({ tags })).toEqual(tags);
  });

  it('selectTagById retrouve le tag ou null', () => {
    expect(selectTagById({ tags }, 2)).toEqual(tags[1]);
    expect(selectTagById({ tags }, 99)).toBeNull();
  });

  it('selectTagNames retourne les noms', () => {
    expect(selectTagNames({ tags })).toEqual(['Développement', 'Perso']);
  });
});