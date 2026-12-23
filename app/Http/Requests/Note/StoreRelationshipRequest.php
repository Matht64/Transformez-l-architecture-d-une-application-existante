<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

/**
 * POST /api/v1/notes/{id}/relationships
 *
 * TODO(phase 4) : rules() -> related_note_id required int
 * (+ règle métier dans NoteService : cible 404/403, auto-lien 422, doublon 409).
 */
class StoreRelationshipRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [];
    }
}