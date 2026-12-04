export function DataState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      role="status"
      className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
    >
      {message}
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="ml-3 font-semibold text-teal-700 underline dark:text-teal-300"
        >
          Retry
        </button>
      )}
    </div>
  );
}
