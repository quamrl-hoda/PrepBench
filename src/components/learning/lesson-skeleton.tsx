export function LessonSkeleton() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem-1px)] w-full flex-col lg:h-[calc(100dvh-4rem-1px)] lg:flex-none lg:flex-row lg:overflow-hidden">
      <div className="hidden w-80 border-r border-border p-4 lg:block">
        <div className="h-5 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-16 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-9 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex-1 space-y-4 px-4 py-8 sm:px-8">
        <div className="h-4 w-64 animate-pulse rounded bg-muted" />
        <div className="h-8 w-80 max-w-full animate-pulse rounded bg-muted" />
        <div className="h-24 max-w-3xl animate-pulse rounded bg-muted" />
        <div className="h-40 max-w-3xl animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
