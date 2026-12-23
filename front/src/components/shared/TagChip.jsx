export default function TagChip({ name, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
      {name}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Retirer le tag ${name}`} className="text-blue-500 hover:text-red-600">
          &times;
        </button>
      )}
    </span>
  );
}