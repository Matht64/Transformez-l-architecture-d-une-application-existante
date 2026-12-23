export default function AuthPageShell({ title, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <h1 className="mb-6 text-center text-2xl font-semibold">
          <span className="text-blue-600">Renote</span> — {title}
        </h1>
        {children}
      </div>
    </div>
  );
}