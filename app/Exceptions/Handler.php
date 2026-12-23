<?php

namespace App\Exceptions;

/**
 * Rendu centralisé des réponses JSON de l'API (enveloppe { status, message, data }).
 *
 * TODO(phase 1) :
 *  - forcer le JSON sous /api (shouldRenderJsonWhen) ;
 *  - mapper les exceptions :
 *      AuthenticationException      -> 401
 *      AuthorizationException       -> 403
 *      ModelNotFoundException       -> 404 (« Note introuvable »…)
 *      ValidationException          -> 422 (erreurs par champ dans data)
 *      DuplicateResourceException   -> 409
 *      BusinessRuleException        -> 422
 *      tout le reste                -> 500 (sans divulgation sensible)
 *
 * Branché dans bootstrap/app.php (withExceptions).
 */
class Handler
{
    //
}