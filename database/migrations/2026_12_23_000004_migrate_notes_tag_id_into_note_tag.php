<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * TODO(phase 2) : migration de données (doc §3.a.3) :
     *   1. pour chaque note avec tag_id, insérer la ligne (note_id, tag_id)
     *      dans note_tag (sans doublon) ;
     *   2. Schema::table('notes', fn (Blueprint $table) => $table->dropColumn('tag_id'));
     *      (drop de colonne géré par Laravel 12 sur SQLite)
     */
    public function up(): void
    {
        //
    }

    /**
     * Reverse the migrations.
     *
     * Non réversible (données transformées) : laisser vide documenté.
     */
    public function down(): void
    {
        //
    }
};