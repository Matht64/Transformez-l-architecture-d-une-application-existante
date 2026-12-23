import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import { relationshipsService } from '../api/relationships';
import { useRelationshipsStore } from './relationshipsStore';

vi.mock('../api/relationships');

beforeEach(() => {
  vi.clearAllMocks();
  useRelationshipsStore.setState({
    relationships: [],
    currentNoteId: null,
    relationshipsLoaded: false,
    loading: false,
    error: null,
    fieldErrors: null,
  });
});

describe('useRelationshipsStore', () => {
  it('fetchRelationships charge les relations de la note courante', async () => {
    relationshipsService.list.mockResolvedValue([
      { id: 1, note_id: 1, related_note_id: 2, related_note: { id: 2, text: 'b', tags: [] } },
    ]);
    await useRelationshipsStore.getState().fetchRelationships(1);
    expect(relationshipsService.list).toHaveBeenCalledWith(1);
    const state = useRelationshipsStore.getState();
    expect(state.currentNoteId).toBe(1);
    expect(state.relationships).toHaveLength(1);
    expect(state.relationshipsLoaded).toBe(true);
  });

  it('fetchRelationships réutilise le cache pour la même note', async () => {
    relationshipsService.list.mockResolvedValue([]);
    const { fetchRelationships } = useRelationshipsStore.getState();
    await fetchRelationships(1);
    await fetchRelationships(1);
    expect(relationshipsService.list).toHaveBeenCalledTimes(1);
  });

  it('fetchRelationships recharg quand on change de note', async () => {
    relationshipsService.list.mockResolvedValue([]);
    const { fetchRelationships } = useRelationshipsStore.getState();
    await fetchRelationships(1);
    await fetchRelationships(2);
    expect(relationshipsService.list).toHaveBeenCalledTimes(2);
    expect(useRelationshipsStore.getState().currentNoteId).toBe(2);
  });

  it('createRelationship ajoute la relation et invalide le cache', async () => {
    relationshipsService.create.mockResolvedValue({ id: 5, note_id: 1, related_note_id: 2 });
    const relationship = await useRelationshipsStore.getState().createRelationship(1, 2);
    expect(relationshipsService.create).toHaveBeenCalledWith(1, 2);
    expect(relationship).toMatchObject({ id: 5 });
    expect(useRelationshipsStore.getState().relationships).toHaveLength(1);
    expect(useRelationshipsStore.getState().relationshipsLoaded).toBe(false);
  });

  it('createRelationship expose le 409 (doublon) en erreur globale', async () => {
    relationshipsService.create.mockRejectedValue(
      new ApiError({ status: 409, message: 'Ces notes sont déjà liées' }),
    );
    const relationship = await useRelationshipsStore.getState().createRelationship(1, 2);
    expect(relationship).toBeNull();
    expect(useRelationshipsStore.getState().error).toBe('Ces notes sont déjà liées');
  });

  it('createRelationship expose le 422 (auto-relation interdite) par champ', async () => {
    relationshipsService.create.mockRejectedValue(
      new ApiError({
        status: 422,
        message: 'Les données fournies sont invalides',
        fields: { related_note_id: ['Une note ne peut pas se lier à elle-même.'] },
      }),
    );
    const relationship = await useRelationshipsStore.getState().createRelationship(1, 1);
    expect(relationship).toBeNull();
    expect(useRelationshipsStore.getState().fieldErrors).toEqual({
      related_note_id: ['Une note ne peut pas se lier à elle-même.'],
    });
  });

  it('deleteRelationship retire la relation', async () => {
    useRelationshipsStore.setState({ relationships: [{ id: 5 }], currentNoteId: 1 });
    relationshipsService.remove.mockResolvedValue(null);
    const ok = await useRelationshipsStore.getState().deleteRelationship(1, 5);
    expect(ok).toBe(true);
    expect(relationshipsService.remove).toHaveBeenCalledWith(1, 5);
    expect(useRelationshipsStore.getState().relationships).toEqual([]);
    expect(useRelationshipsStore.getState().relationshipsLoaded).toBe(false);
  });
});