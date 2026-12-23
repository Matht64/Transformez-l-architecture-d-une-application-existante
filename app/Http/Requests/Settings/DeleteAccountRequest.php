<?php

namespace App\Http\Requests\Settings;

use Illuminate\Foundation\Http\FormRequest;

/**
 * DELETE /api/v1/settings/account
 *
 * TODO(phase 4) : rules() -> password required string
 * (vérifié contre le hash avant suppression du compte).
 */
class DeleteAccountRequest extends FormRequest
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