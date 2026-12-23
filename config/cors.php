<?php

/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
|
| Origine(s) autorisée(s) pour l'API (doc §3.b, §5.5). En développement :
| le serveur Vite de front/ (http://localhost:5173). À restreindre en
| production à l'origine réelle du front.
|
| Chargé par le middleware HandleCors (groupe « api », bootstrap/app.php).
|
*/

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        env('FRONTEND_URL', 'http://localhost:5173'),
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];