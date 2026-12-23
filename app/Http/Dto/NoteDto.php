<?php

namespace App\Http\Dto;

use App\Models\Note;

/**
 * Une note telle que vue par le client (doc §3.a.3).
 *
 * Contrat JSON :
 * { "id": 1, "text": "Contenu de la note", "tags": [{ "id": 2, "name": "Développement" }],
 *   "created_at": "2026-12-01T09:00:00Z", "updated_at": "2026-12-01T09:00:00Z" }
 *
 * N'expose jamais user_id.
 *
 * TODO(phase 4) : from(Note $note): self + toArray(): array
 */
final class NoteDto
{
    //
}