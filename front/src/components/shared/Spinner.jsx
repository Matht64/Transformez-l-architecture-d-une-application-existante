export default function Spinner({ small = false }) {
  const size = small ? 'h-4 w-4 border-2' : 'h-8 w-8 border-4';
  return (
    <span
      role="status"
      aria-label="Chargement"
      className={`inline-block animate-spin rounded-full border-gray-300 border-t-blue-600 dark:border-gray-600 ${size}`}
    />
  );
}