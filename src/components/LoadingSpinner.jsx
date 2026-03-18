export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-gray-600">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
        <span>{label}</span>
      </div>
    </div>
  );
}
