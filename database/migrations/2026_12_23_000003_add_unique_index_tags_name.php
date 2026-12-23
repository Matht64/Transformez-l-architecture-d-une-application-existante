<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * TODO(phase 2) : index unique sur tags.name (doc §3.a.3) :
     *   Schema::table('tags', fn (Blueprint $table) => $table->unique('name'));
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
        // TODO(phase 2) : Schema::table('tags', fn (Blueprint $table) => $table->dropUnique('tags_name_unique'));
    }
};