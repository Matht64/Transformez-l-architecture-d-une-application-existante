<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Violation d'une règle métier -> HTTP 422.
 *
 * Exemples : auto-relation interdite, mot de passe courant incorrect.
 *
 * TODO(phase 1) : constructeur (message, données optionnelles par champ) ;
 * rendu par Handler vers l'enveloppe { status: error, message, data }.
 */
class BusinessRuleException extends RuntimeException
{
    //
}