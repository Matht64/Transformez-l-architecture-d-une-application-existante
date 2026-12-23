<?php

namespace App\Http\Controllers;

/**
 * Settings du compte (doc §3.b — Settings).
 *
 * TODO(phase 4) :
 *  - PATCH  /settings/profile    200, 401, 422  (email modifié -> re-vérification)
 *  - PUT    /settings/password   200, 401, 422  (current_password + password)
 *  - DELETE /settings/account    200, 401, 422  (password requis)
 *
 * Logique triviale gérée ici + modèle User (pas de service dédié — doc §4.1) ;
 * répond via Controller::success() / error().
 */
class SettingsController extends Controller
{
    //
}