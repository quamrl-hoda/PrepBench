"use client";

export default function ExploreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-16 text-center">
      <h2 className="font-heading text-2xl font-semibold">Subjects could not be loaded</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The catalog request failed. Try again, or come back after the database is available.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
