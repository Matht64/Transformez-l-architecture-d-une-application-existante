<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

/**
 * PUT /api/v1/settings/password
 *
 * TODO(phase 4) : rules() -> current_password required string +
 * verification de l'authentification ; password required string min:8 confirmed.
 */
class UpdatePasswordRequest extends FormRequest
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