<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * TODO(phase 2) : table note_relationships (doc §3.a.3) :
     *   id, note_id, related_note_id, timestamps
     *   FK note_id         -> notes.id ON DELETE CASCADE
     *   FK related_note_id -> notes.id ON DELETE CASCADE
     *   unique (note_id, related_note_id) — paire unique, pas d'auto-relation
     *   (la règle d'auto-relation est portée par NoteService, ADR 0007)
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
        Schema::dropIfExists('note_relationships');
    }
};