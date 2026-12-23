<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

/**
 * POST /api/v1/notes
 *
 * TODO(phase 4) : rules() -> text required string ;
 * tag_ids nullable array, each int + exists:tags,id.
 */
class StoreNoteRequest extends FormRequest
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