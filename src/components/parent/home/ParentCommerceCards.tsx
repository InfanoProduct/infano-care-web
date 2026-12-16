'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PRODUCTS, bestPriceFor, inr, offers, type ProductKey } from '@/lib/catalog';
import { useFamily } from '@/components/shell/family-context';
import { Bar, Cover, Icon, ICONS, SectionTitle } from '@/components/ui/primitives';
import { useAuthStore } from '@/store/auth-store';
import { useCourseCurriculum, useParentCourseProgress } from '@/hooks/use-course';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders } from '@/features/parent/lib/orders-utils';
import { useQuery } from '@tanstack/react-query';
import { rewardsService } from '@/services/rewards.service';
import { useEbookLibrary } from '@/hooks/use-ebooks';
import { useCatalogProducts } from '@/hooks/use-shop-products';
import { summarizeBook } from '@/features/awkward-age/summary';

/** Her "I'd love this" wishes, shown first after the banner. She never sees prices. */
export function WishCard() {
  const f = useFamily();
  const { getCatalogProduct } = useCatalogProducts();
  const open = f.wishes.filter((k) => !f.has(k));
  const [showAll, setShowAll] = useState(false);
  if (!open.length) return null;
  const visible = showAll ? open : open.slice(0, 2);

  return (
    <div className="flex flex-col gap-4" aria-label={`Wishes from ${f.kid.name}`}>
      {visible.map((k) => {
        const p = PRODUCTS[k];
        const best = bestPriceFor(k, f.owned, f.kid.ageBand);
        return (
          <section
            key={k}
            aria-label={`${p.name} wish from ${f.kid.name}`}
            className="relative flex animate-pop flex-wrap items-center gap-5 overflow-hidden rounded-[30px] border-2 border-dashed border-[#E0C060] bg-gradient-to-br from-butter to-rose-blush p-5"
          >
            <div className="flex min-w-[260px] flex-1 flex-col gap-2">
              <span className="chip self-start bg-rose text-white">NEW WISH · FROM HER SPACE</span>
              <span className="h-display text-[30px] text-butter-gold">A wish from {f.kid.name}</span>
              <div className="rounded-[6px_20px_20px_20px] bg-white px-4 py-3 text-[17px] font-bold shadow-card">
                “I’d love {p.name}.” <span className="text-rose">♥</span>
              </div>
              <span className="text-sm text-muted">
                She tapped the heart in her space. She never sees prices. Ask her what made her tap it — a lovely way into the topic.
              </span>
            </div>
            <div className="flex min-w-[260px] flex-1 items-center gap-4 rounded-[22px] bg-white/80 p-4">
              <span className="h-[102px] w-[74px] -rotate-3 overflow-hidden rounded-[3px_8px_8px_3px] shadow-soft">
                <Cover src={getCatalogProduct(k)?.imageUrl || p.cover} />
              </span>
              <span className="flex flex-1 flex-col gap-2">
                <strong>{p.name}</strong>
                <span className="text-xs text-muted">{p.sub}</span>
                <button
                  type="button"
                  className="btn min-h-[46px] self-start text-sm"
                  onClick={() => f.openPurchase(best.viaBundle?.id || k)}
                >
                  Get it · {inr(best.pay)}
                  {best.viaBundle ? ' with credit' : ''}
                </button>
              </span>
            </div>
          </section>
        );
      })}
      {open.length > 2 && (
        <button type="button" className="btn-ghost self-start" onClick={() => setShowAll((current) => !current)}>
          {showAll ? 'Show less' : `Show ${open.length - 2} more ${open.length - 2 === 1 ? 'wish' : 'wishes'}`}
        </button>
      )}
    </div>
  );
}

export function CoursePreviewCard() {
  const f = useFamily();
  const { data: curriculum } = useCourseCurriculum();
  const chapters = curriculum?.course.chapters ?? [];
  const chapter = chapters.find((item) => item.lessons.some((lesson) => lesson.freePreview));
  const preview = chapter?.lessons.find((lesson) => lesson.freePreview);
  if (f.has('course') || f.kid.ageBand === '6–8' || !preview || !chapter) return null;
  const href = '/dashboard/parent/preview/' + encodeURIComponent(preview.id);
  const lessonCount = chapters.reduce((count, item) => count + item.lessons.length, 0);

  return (
    <section aria-label="Course preview" className="flex flex-wrap overflow-hidden rounded-[28px] bg-plum text-white">
      <Link
        href={href}
        aria-label="Watch the free lesson preview"
        className="relative grid min-h-[220px] flex-[1_1_300px] place-items-center overflow-hidden"
      >
        <Cover src="/course-preview.png" className="absolute inset-0" />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-plum-night/60 to-transparent" />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
          FREE PREVIEW · {preview.code}
          {preview.video?.duration_label ? ' · ' + preview.video.duration_label : ''}
        </span>
        <span className="relative grid h-[76px] w-[76px] animate-bob place-items-center rounded-full bg-white shadow-[0_0_0_10px_rgba(255,255,255,.16)]">
          <Icon d={ICONS.play} size={30} stroke="#C2456A" />
        </span>
        <span className="absolute bottom-3 left-3.5 font-extrabold [text-shadow:0_1px_6px_rgba(0,0,0,.4)]">
          {preview.title}
          <span className="block text-xs opacity-90">{chapter.worldName} · with Gigi</span>
        </span>
      </Link>
      <div className="flex flex-[1_1_300px] flex-col justify-center gap-2.5 p-6">
        <span className="eyebrow text-rose-soft">GirlHood: HerNext course</span>
        <h2 className="text-[22px] font-bold leading-snug">See what {f.kid.name} would learn, before you decide</h2>
        <p className="text-lav">
          {lessonCount} expert-led video lessons in {chapters.length} worlds, with games, quick cards and private reflections. Watch the first lesson free.
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Link href={href} className="inline-flex min-h-[48px] items-center rounded-full bg-white px-5 font-extrabold text-plum">
            Watch the free preview
          </Link>
          <Link href="/dashboard/parent/preview" className="inline-flex min-h-[48px] items-center rounded-full border-2 border-white/60 px-5 font-bold">
            See all {lessonCount} lessons
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ShelfProgress() {
  const f = useFamily();
  const { getCatalogProduct } = useCatalogProducts();
  const { data: course } = useParentCourseProgress(f.has('course'));
  const { data: ebookLibrary } = useEbookLibrary();
  const awkwardAgeBook = ebookLibrary?.ebooks?.find((b) => b.bookSlug === 'awkward-age');
  const bookSummary = awkwardAgeBook ? summarizeBook(awkwardAgeBook.state, f.kid.name) : null;
  const keys = Object.keys(f.owned) as ProductKey[];
  if (!keys.length) return null;

  const liveProgress = (k: ProductKey) => {
    if (k === 'course' && course?.metrics.totalLessons) {
      return { done: course.metrics.completedLessons, total: course.metrics.totalLessons };
    }
    if (k === 'ebook' && bookSummary) {
      return {
        done: bookSummary.chaptersFinished,
        total: bookSummary.sections.filter((section) => section.kind === 'chapter').length,
      };
    }
    if (k === 'book') return { done: f.rewards.metrics['book.chapters_ticked'] || 0, total: 9 };
    if (k === 'wb') return { done: f.rewards.metrics['wb.pages_stamped'] || 0, total: 90 };
    if (k === 'bubble') return { done: f.rewards.metrics['bubble.stories_read'] || 0, total: 6 };
    return null;
  };

  return (
    <section className="card flex flex-col gap-3">
      <SectionTitle aside={`${keys.length} ${keys.length === 1 ? 'item' : 'items'}`}>
        What she has, step by step
      </SectionTitle>
      {keys.map((k) => {
        const p = PRODUCTS[k];
        const pr = liveProgress(k);
        const wait = f.entitlements.some((item) => item.offering === k && item.status === 'awaiting_delivery');
        const label = p.unitLabel === 'sections' ? 'pages' : p.key === 'course' ? 'lessons' : p.unitLabel;
        return (
          <div key={k} className="flex items-center gap-3 rounded-[18px] p-3" style={{ background: p.bg }}>
            <span className="h-14 w-10 flex-none overflow-hidden rounded bg-white shadow-soft">
              <Cover src={getCatalogProduct(k)?.imageUrl || p.cover} />
            </span>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex justify-between text-sm">
                <strong>{p.name}</strong>
                <span className="font-semibold text-ink">
                  {wait
                    ? 'Shipping now'
                    : f.learners.length === 0
                    ? 'Set up profile to start'
                    : pr
                    ? `${pr.done} of ${pr.total} ${label}`
                    : 'In her space'}
                </span>
              </div>
              <Bar value={wait || !pr || !pr.total ? 0 : pr.done / pr.total} color={p.ink} track="rgba(255,255,255,.8)" />
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function PrintDeliveryCard() {
  const family = useFamily();
  const userId = useAuthStore((state) => state.user?.id);
  const orderIds = new Set(
    family.entitlements.flatMap((item) =>
      (item.offering === 'book' || item.offering === 'wb') && item.status !== 'revoked' && item.sourceOrderId
        ? [item.sourceOrderId]
        : []
    )
  );
  const orders = useParentOrdersSummary(userId, orderIds.size > 0);
  const delivery = normalizeParentOrders(orders.data).find((order) => order.hasPhysical && orderIds.has(order.id));
  if (!delivery) return null;

  const statuses: Record<string, string> = {
    PLACED: 'Order placed',
    PROCESSING: 'Preparing to ship',
    SHIPPED: 'Shipped',
    DELIVERED: 'Delivered',
    ON_HOLD: 'On hold',
  };
  return (
    <section className="card flex flex-wrap items-center justify-between gap-3">
      <div>
        <SectionTitle>{delivery.title}</SectionTitle>
        <p className="text-sm text-muted">{statuses[delivery.orderStatus ?? ''] ?? 'Status unavailable'}</p>
      </div>
      <Link className="btn-ghost" href={'/dashboard/parent/track/' + encodeURIComponent(delivery.id)}>
        Track order
      </Link>
    </section>
  );
}

export function UpgradeOffers() {
  const family = useFamily();
  const { getCatalogProduct } = useCatalogProducts();
  const userId = useAuthStore((state) => state.user?.id);
  const learnerId = family.activeChild?.id;
  useQuery({
    queryKey: ['parent-family-catalog', userId, learnerId],
    queryFn: () => rewardsService.getFamilyCatalog(learnerId),
    enabled: Boolean(userId && learnerId),
  });
  const list = offers(family.owned, family.kid.ageBand).slice(0, 2);
  const showBubbleOffer = family.kid.ageBand === '6–8' && !family.has('bubble');
  if (!list.length && !showBubbleOffer) return null;

  if (!list.length && showBubbleOffer) {
    const bubble = PRODUCTS.bubble;
    return (
      <section className="flex flex-col gap-3">
        <div>
          <span className="font-display text-xl font-bold text-rose">Made for ages 6–10</span>
          <h2 className="text-[22px] font-bold">Ways to begin</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <section
            className="relative flex flex-col gap-2.5 overflow-hidden rounded-[26px] p-5"
            style={{ background: bubble.bg }}
          >
            <span aria-hidden className="absolute -bottom-12 -right-10 h-36 w-36 animate-wob bg-white/45" />
            <span className="relative self-start rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-white">
              INTERACTIVE STORY · 61 PAGES
            </span>
            <div className="relative flex items-center gap-3">
              <span className="h-[62px] w-[46px] flex-none overflow-hidden rounded-[4px_8px_8px_4px] border-2 border-white bg-white shadow-soft">
                <Cover src={bubble.cover} />
              </span>
              <h3 className="text-[19px] font-bold leading-snug">{bubble.name}</h3>
            </div>
            <p className="relative text-sm">{bubble.sub}. Unlocks instantly in her space.</p>
            <div className="relative flex flex-wrap items-baseline gap-2">
              <strong className="text-[28px]">{inr(bubble.price)}</strong>
              <span className="text-[13px] font-semibold text-muted-plum">
                With voices, games &amp; stickers
              </span>
            </div>
            <button
              type="button"
              onClick={() => family.openPurchase('bubble')}
              className="relative mt-auto min-h-[48px] rounded-full bg-ink px-5 text-[15px] font-bold text-white"
            >
              Get it · {inr(bubble.price)}
            </button>
          </section>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <div>
        <span className="font-display text-xl font-bold text-rose">
          {list.some((o) => o.credit > 0) ? 'Pay only the difference' : 'Ways to begin'}
        </span>
        <h2 className="text-[22px] font-bold">
          {list.some((o) => o.credit > 0) ? 'Complete the set' : 'Bundles for her age'}
        </h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((o) => {
          const cardBg = o.id === 'full' ? '#FBD3DC' : o.id === 'ecourse' ? '#D8ECF8' : '#FFF4C7';
          return (
            <section
              key={o.id}
              className="relative flex flex-col gap-2.5 overflow-hidden rounded-[26px] p-5"
              style={{ background: cardBg }}
            >
              <span aria-hidden className="absolute -bottom-12 -right-10 h-36 w-36 animate-wob bg-white/45" />
              <span className="relative self-start rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-white">
                {o.tag}
              </span>
              <div className="relative flex items-center gap-3">
                <div className="flex">
                  {o.items.map((k, idx) => (
                    <span
                      key={k}
                      className="-mr-3 h-[62px] w-[46px] overflow-hidden rounded-[4px_8px_8px_4px] border-2 border-white bg-white shadow-soft"
                      style={{ transform: `rotate(${idx * 6 - 4}deg)` }}
                    >
                      <Cover src={getCatalogProduct(k)?.imageUrl || PRODUCTS[k].cover} />
                    </span>
                  ))}
                </div>
                <h3 className="ml-3 text-[19px] font-bold leading-snug">{o.name}</h3>
              </div>
              <p className="relative text-sm">
                Adds {o.missing.map((k) => PRODUCTS[k].short).join(' + ')}
                {o.missing.some((k) => PRODUCTS[k].kind === 'digital')
                  ? '. Unlocks instantly in her space.'
                  : '. Ships in 6–7 days.'}
              </p>
              <div className="relative flex flex-wrap items-baseline gap-2">
                <strong className="text-[28px]">{inr(o.pay)}</strong>
                <span className="text-[13px] font-semibold text-muted-plum">
                  {o.credit > 0
                    ? `${inr(o.price)} bundle − ${inr(o.credit)} you already paid`
                    : `Separately ${inr(o.price + o.save)} · save ${inr(o.save)}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => family.openPurchase(o.id)}
                className="relative mt-auto min-h-[48px] rounded-full bg-ink px-5 text-[15px] font-bold text-white"
              >
                {o.credit > 0 ? 'Upgrade' : 'Get it'} · {inr(o.pay)}
              </button>
            </section>
          );
        })}
      </div>
    </section>
  );
}
