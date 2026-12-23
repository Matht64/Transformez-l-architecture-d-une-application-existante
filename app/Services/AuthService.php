<?php

namespace App\Services;

/**
 * Cycle de vie du token et du compte (doc §3.a.2, §3.b — Authentification).
 *
 * TODO(phase 3) :
 *  - register : création du compte + token (409 email existant) ;
 *  - login : vérification des identifiants + émission du token (Sanctum) ;
 *  - logout : révocation du token courant ;
 *  - me : utilisateur courant (UserDto) ;
 *  - forgotPassword : email de réinitialisation (réponse identique, anti-enumeration) ;
 *  - resetPassword : nouveau mot de passe via token signé ;
 *  - confirm : re-authentification par mot de passe ;
 *  - resendVerification / verify : email de vérification.
 */
class AuthService
{
    //
}