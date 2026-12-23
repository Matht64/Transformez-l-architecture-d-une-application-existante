<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

/**
 * PATCH /api/v1/settings/profile
 *
 * TODO(phase 4) : rules() -> name nullable string max:255 ;
 * email nullable email (changé -> email à re-vérifier).
 */
class UpdateProfileRequest extends FormRequest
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