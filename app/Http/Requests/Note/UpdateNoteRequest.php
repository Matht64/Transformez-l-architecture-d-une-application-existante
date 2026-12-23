<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

/**
 * PUT /api/v1/notes/{id}
 *
 * TODO(phase 4) : rules() -> text required string ;
 * tag_ids nullable array, each int + exists:tags,id.
 */
class UpdateNoteRequest extends FormRequest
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