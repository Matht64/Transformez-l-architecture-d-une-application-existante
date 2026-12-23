export default function ErrorAlert({ error, onDismiss }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
    >
      <p>{error}</p>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Fermer" className="text-lg font-bold leading-none">
          &times;
        </button>
      )}
    </div>
  );
}