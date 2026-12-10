'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { summarizeBook } from '@/features/awkward-age/summary';
import { ModuleHeader, Page } from '@/components/shell/ModuleHeader';

export default function BookChaptersPage() {
  const { bookSlug } = useParams<{ bookSlug: string }>();
  const router = useRouter();
  const library = useEbookLibrary();

  useEffect(() => {
    if (bookSlug === 'my-body-my-bubble') {
      router.replace('/dashboard/reading-space/my-body-my-bubble');
    }
  }, [bookSlug, router]);

  if (bookSlug === 'my-body-my-bubble') return null;
  const book = library.data?.ebooks.find((item) => item.bookSlug === bookSlug);
  const summary = book?.hasInteractiveReader && bookSlug === 'awkward-age' ? summarizeBook(book.state) : null;

  return (
    <>
      <ModuleHeader title={book?.title ?? 'Library'} />
      <Page>
        {library.isPending && <p role="status">Loading chapters…</p>}
        {library.isError && <button type="button" className="btn" onClick={() => void library.refetch()}>Retry loading chapters</button>}
        {library.isSuccess && !book && <p>This book is unavailable for this profile.</p>}
        {book && <Link className="btn" href={`/dashboard/reading-space/${encodeURIComponent(bookSlug)}`}>Open reader</Link>}
        {summary && (
          <ul className="mt-5 grid gap-3" aria-label="Chapters">
            {summary.sections.filter((section) => section.kind === 'chapter').map((section) => (
              <li key={section.n}>
                <Link href={section.href} className="card flex items-center justify-between gap-4">
                  <strong>{section.title}</strong><span>{section.percent}% read</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}
