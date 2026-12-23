<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * TODO(phase 2) : table personal_access_tokens (Sanctum) :
     *   id, tokenable (morphs), name, token (unique),
     *   abilities (nullable), last_used_at (nullable), expires_at (nullable),
     *   timestamps.
     * (ou publication de la migration officielle :
     *  `php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"`)
     */
    public function up(): void
    {
        //
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
    }
};