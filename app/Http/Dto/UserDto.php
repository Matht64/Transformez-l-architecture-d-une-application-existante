<?php

namespace App\Http\Dto;

use App\Models\User;

/**
 * Un utilisateur (doc §3.b — Authentification : data.user).
 *
 * Contrat JSON : { "id": 1, "name": "Ada", "email": "ada@mail.com" }
 *
 * N'expose jamais password / vérification interne.
 *
 * TODO(phase 4) : from(User $user): self + toArray(): array
 */
final class UserDto
{
    //
}