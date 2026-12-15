export function SectionSkeleton({
  variant = 'cards',
}: {
  variant?: 'hero' | 'cards' | 'settings' | 'list';
}) {
  if (variant === 'hero') {
    return (
      <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading">
        <div className="h-10 w-64 rounded-2xl bg-line animate-pulse" />
        <div className="h-48 w-full rounded-[32px] bg-line animate-pulse" />
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="h-44 rounded-[28px] bg-line animate-pulse" />
          <div className="h-44 rounded-[28px] bg-line animate-pulse" />
        </div>
      </div>
    );
  }

  if (variant === 'settings') {
    return (
      <div className="grid max-w-[1080px] items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]" aria-busy="true" aria-label="Loading">
        <div className="flex flex-col gap-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 rounded-[14px] bg-line animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-[24px] border border-line bg-white p-6">
          <div className="h-6 w-40 rounded-lg bg-line animate-pulse" />
          <div className="mt-4 h-20 rounded-2xl bg-mist animate-pulse" />
          <div className="mt-3 h-20 rounded-2xl bg-mist animate-pulse" />
        </div>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className="flex max-w-4xl flex-col gap-3" aria-busy="true" aria-label="Loading">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-[24px] border border-line bg-white p-5">
            <div className="h-4 w-36 rounded bg-line animate-pulse" />
            <div className="mt-3 h-5 w-64 rounded bg-mist animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2" aria-busy="true" aria-label="Loading">
      <div className="h-52 rounded-[28px] bg-line animate-pulse" />
      <div className="h-52 rounded-[28px] bg-line animate-pulse" />
    </div>
  );
}
