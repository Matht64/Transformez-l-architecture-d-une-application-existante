<?php

namespace App\Http\Dto;

use App\Models\NoteRelationship;

/**
 * Une relation entre deux notes (doc §3.b — Relations entre notes).
 *
 * Contrat JSON (POST, 201) :
 * { "id": 1, "note_id": 1, "related_note_id": 2 }
 *
 * Contrat JSON (GET) : idem + "related_note" (NoteDto) quand la relation
 * liée est chargée.
 *
 * TODO(phase 4) : from(NoteRelationship $relationship, bool $withRelatedNote = false): self
 *                + toArray(): array
 */
final class NoteRelationshipDto
{
    //
}