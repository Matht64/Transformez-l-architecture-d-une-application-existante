<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * TODO(phase 2) : table note_tag — pivot notes <-> tags (doc §3.a.3) :
     *   note_id, tag_id
     *   PK composite (note_id, tag_id)
     *   FK note_id -> notes.id ON DELETE CASCADE
     *   FK tag_id  -> tags.id  ON DELETE CASCADE
     * (supprimer un tag conserve les notes ; supprimer une note nettoie ses pivots)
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
        Schema::dropIfExists('note_tag');
    }
};