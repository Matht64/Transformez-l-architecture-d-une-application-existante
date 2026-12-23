<?php

namespace App\Http\Controllers;

/**
 * Notes : CRUD + sous-ressources (doc §3.b — Notes / Association / Relations).
 *
 * TODO(phase 4) :
 *  - GET    /notes                                  200, 401 (tri latest, filtre ?tag_id=)
 *  - GET    /notes/{id}                            200, 401, 403, 404
 *  - POST   /notes                                 201, 401, 422
 *  - PUT    /notes/{id}                            200, 401, 403, 404, 422
 *  - DELETE /notes/{id}                            200, 401, 403, 404 (data: null)
 *  - GET    /notes/{id}/tags                       200, 401, 403, 404
 *  - POST   /notes/{id}/tags                       200, 401, 403, 404, 422 (idempotent)
 *  - DELETE /notes/{id}/tags/{tagId}               200, 401, 403, 404
 *  - GET    /notes/{id}/relationships              200, 401, 403, 404
 *  - POST   /notes/{id}/relationships              201, 401, 403, 404, 409, 422
 *  - DELETE /notes/{id}/relationships/{relationshipId}  200, 401, 403, 404
 *
 * Délègue à NoteService ; répond via Controller::success() / error().
 */
class NoteController extends Controller
{
    //
}