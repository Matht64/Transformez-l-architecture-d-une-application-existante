<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

/**
 * POST /api/v1/notes/{id}/tags
 *
 * TODO(phase 4) : rules() -> tag_id required int + exists:tags,id.
 */
class AttachTagRequest extends FormRequest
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