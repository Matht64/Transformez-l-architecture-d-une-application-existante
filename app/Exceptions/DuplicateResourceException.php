<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Ressource en double -> HTTP 409.
 *
 * Exemples : tag existant (name unique), relation déjà créée (paire unique),
 * email déjà utilisé à l'inscription.
 *
 * TODO(phase 1) : constructeur (message) ; rendu par Handler vers
 * l'enveloppe { status: error, message, data: null }.
 */
class DuplicateResourceException extends RuntimeException
{
    //
}