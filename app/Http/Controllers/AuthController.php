<?php

namespace App\Http\Controllers;

/**
 * Endpoints d'authentification (doc §3.b — Authentification).
 *
 * TODO(phase 4) :
 *  - POST /auth/register              201, 409, 422
 *  - POST /auth/login (throttle:5,1)  200, 422, 429
 *  - POST /auth/logout                200, 401
 *  - GET  /auth/me                    200, 401
 *  - POST /auth/forgot-password       200, 401, 422 (réponse identique, anti-enumeration)
 *  - POST /auth/reset-password        200, 401, 422
 *  - POST /auth/confirm               200, 401, 422 (validation inline — ADR 0005)
 *  - POST /auth/resend-verification   200, 401 (validation inline — ADR 0005)
 *  - GET  /auth/verification/{id}/{hash} (throttle:6,1)  200, 401, 403
 *
 * Délègue à AuthService ; répond via Controller::success() / error().
 */
class AuthController extends Controller
{
    //
}