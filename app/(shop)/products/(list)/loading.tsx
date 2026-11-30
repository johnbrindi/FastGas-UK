export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-8" aria-busy="true" aria-label="Loading products">
      <div className="mb-4 h-3 w-32 rounded bg-muted" />
      <div className="mb-3 h-9 w-80 rounded bg-muted" />
      <div className="mb-8 h-4 w-full max-w-2xl rounded bg-muted" />
      <div className="flex gap-8">
        <div className="hidden h-96 w-60 rounded-md bg-muted lg:block" />
        <div className="grid flex-1 grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-80 rounded-md bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}
