<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Lien orienté entre deux notes (doc §3.a.3, ADR 0007).
 *
 * Table note_relationships : note_id, related_note_id —
 * paire unique, FK cascade des deux côtés.
 *
 * TODO(phase 2) :
 *  - $fillable = ['note_id', 'related_note_id'] ;
 *  - note() : belongsTo(Note::class, 'note_id') ;
 *  - relatedNote() : belongsTo(Note::class, 'related_note_id').
 */
class NoteRelationship extends Model
{
    //
}