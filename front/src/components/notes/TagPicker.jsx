/** Multi-sélecteur de tags (pastilles cliquables) pour NoteForm. */
export default function TagPicker({ tags, selected, onChange }) {
  const toggle = (id) => {
    onChange(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  };

  if (tags.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">Aucun tag disponible — créez-en dans l&apos;onglet Tags.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Tags de la note">
      {tags.map((tag) => {
        const active = selected.includes(tag.id);
        return (
          <label
            key={tag.id}
            className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition ${
              active
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-gray-300 text-gray-700 hover:border-blue-400 dark:border-gray-700 dark:text-gray-200'
            }`}
          >
            <input type="checkbox" className="sr-only" checked={active} onChange={() => toggle(tag.id)} />
            {tag.name}
          </label>
        );
      })}
    </div>
  );
}