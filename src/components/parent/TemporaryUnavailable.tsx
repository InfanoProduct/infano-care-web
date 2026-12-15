'use client';

export function TemporaryUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <section className="card mx-auto flex max-w-xl flex-col items-center gap-3 py-10 text-center" role="status">
      <h2 className="h-display text-2xl">We couldn’t load this right now</h2>
      <p className="max-w-md text-sm text-muted-plum">
        The connection was interrupted. Please try again in a moment.
      </p>
      <button type="button" className="btn mt-2" onClick={onRetry}>Try again</button>
    </section>
  );
}
