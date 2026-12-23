<?php

namespace App\Http\Controllers;

/**
 * Tags : lexique global (doc §3.b — Tags).
 *
 * TODO(phase 4) :
 *  - GET    /tags         200, 401 (triés par nom)
 *  - GET    /tags/{id}    200, 401, 404
 *  - POST   /tags         201, 401, 409, 422 (nom unique, max:50)
 *  - PUT    /tags/{id}    200, 401, 404, 409, 422
 *  - DELETE /tags/{id}    200, 401, 404 (pivots dissociés, notes conservées)
 *
 * Délègue à TagService ; répond via Controller::success() / error().
 */
class TagController extends Controller
{
    //
}