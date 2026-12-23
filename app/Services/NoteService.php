<?php

namespace App\Services;

/**
 * Métier des notes : CRUD + liens tags + relations (doc §3.a.2, §5.3).
 *
 * TODO(phase 3) :
 *  - CRUD scopé à l'utilisateur courant (ADR 0003) :
 *      404 si note introuvable, 403 si note d'un autre utilisateur ;
 *  - liste triée « latest », filtre optionnel ?tag_id= ;
 *  - association / dissociation de tags (idempotent, note conservée si tag supprimé) ;
 *  - relations : auto-relation interdite (422), paire unique (409),
 *      cible inexistante (404), cible d'un autre utilisateur (403) —
 *      note : pas de Policies, les règles vivent ici (ADR 0003).
 */
class NoteService
{
    //
}