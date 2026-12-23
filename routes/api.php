<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Renote — /api/v1
|--------------------------------------------------------------------------
|
| Enveloppe { status, message, data } sur TOUTES les réponses, y compris
| les erreurs (Handler, phase 1).
|
| Auth : Bearer token Sanctum sur tous les endpoints protégés
| (tous sauf POST /auth/register et POST /auth/login).
|
| TODO(phase 1) :
|   Route::prefix('auth')->group(...)
|     POST register · POST login (throttle:5,1) · POST logout
|     GET  me · POST forgot-password · POST reset-password
|     POST confirm · POST resend-verification
|     GET  verification/{id}/{hash} (throttle:6,1)
|   Route::middleware('auth:sanctum')->group(...)
|     PATCH settings/profile · PUT settings/password · DELETE settings/account
|     CRUD notes + notes/{id}/tags + notes/{id}/relationships
|     CRUD tags
|
*/

//