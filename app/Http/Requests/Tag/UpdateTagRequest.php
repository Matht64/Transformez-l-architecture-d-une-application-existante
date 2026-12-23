<?php

namespace App\Http\Requests\Tag;

use Illuminate\Foundation\Http\FormRequest;

/**
 * PUT /api/v1/tags/{id}
 *
 * TODO(phase 4) : rules() -> name required string max:50
 * (unicité hors de l'id courant -> 409).
 */
class UpdateTagRequest extends FormRequest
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