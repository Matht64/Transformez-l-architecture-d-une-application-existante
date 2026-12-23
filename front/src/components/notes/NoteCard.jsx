import { Link } from 'react-router-dom';
import TagChip from '../shared/TagChip';

export default function NoteCard({ note }) {
  return (
    <li>
      <Link
        to={`/notes/${note.id}`}
        className="block rounded-lg border border-gray-200 bg-white p-4 transition hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-blue-500"
      >
        <p className="line-clamp-3 whitespace-pre-wrap text-sm">{note.text}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(note.tags ?? []).map((tag) => (
            <TagChip key={tag.id} name={tag.name} />
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Modifiée le {new Date(note.updated_at).toLocaleDateString('fr-FR')}
        </p>
      </Link>
    </li>
  );
}