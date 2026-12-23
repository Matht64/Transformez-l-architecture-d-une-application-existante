<?php

namespace App\Http\Requests\Tag;

use Illuminate\Foundation\Http\FormRequest;

/**
 * POST /api/v1/tags
 *
 * TODO(phase 4) : rules() -> name required string max:50
 * (unicité gérée en base + TagService -> 409).
 */
class StoreTagRequest extends FormRequest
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