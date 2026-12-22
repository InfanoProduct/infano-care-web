'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Gift, ShoppingBag } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders } from '@/features/parent/lib/orders-utils';
import { Cover } from '@/components/ui/primitives';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export function OrdersBillingPanel() {
  const user = useAuthStore((s) => s.user);
  const { data: ordersSummary, isLoading } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);
  const gifts = (ordersSummary?.orders || []).filter((o: any) => o.isGift);

  if (isLoading) {
    return <SectionSkeleton variant="list" />;
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-medium text-muted">
        Select an order to view full details, delivery tracking, invoices, or request a refund.
      </p>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-[#E8D7DF] bg-white px-6 py-12 text-center shadow-card">
          <div className="grid h-24 w-24 place-items-center rounded-full bg-[#FDEFF0] text-[#A8365A]">
            <ShoppingBag className="h-11 w-11 stroke-[1.7]" />
          </div>
          <h2 className="mt-5 h-display text-2xl font-bold text-ink">No orders yet</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your digital courses, eBooks, and paperback books will appear here once you complete a purchase.
          </p>
          <div className="mt-6 flex items-center justify-center">
            <Link href="/dashboard/parent/shop" className="btn">
              Browse Shop
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((ord) => {
            const paidDate = ord.createdAt
              ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : '—';
            const thumbSrc = ord.items[0]?.imageUrl || '/img/cover-aa.webp';
            const detailHref = `/dashboard/parent/orders/${encodeURIComponent(ord.id)}`;
            const itemCount = ord.items.reduce((sum, it) => sum + (it.quantity || 1), 0) || 1;
            const upgradeItem = ord.items.find(
              (it) => it.type === 'COMBO' && it.catalogPrice && it.unitPrice < it.catalogPrice
            );
            const upgradeCredit = upgradeItem && upgradeItem.catalogPrice
              ? Math.round((upgradeItem.catalogPrice - upgradeItem.unitPrice) * 100) / 100
              : 0;

            return (
              <article
                key={ord.id}
                className="group overflow-hidden rounded-[24px] border border-line bg-white shadow-card transition-all hover:border-line2 hover:shadow-md"
              >
                <Link
                  href={detailHref}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="h-16 w-12 shrink-0 overflow-hidden rounded-xl bg-rose-pink/60 shadow-2xs">
                      <Cover src={thumbSrc} alt={ord.title} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="eyebrow text-muted2">{ord.orderCode}</span>
                        <span
                          className={`chip px-2.5 py-0.5 text-[10px] ${
                            ord.isPaid
                              ? 'bg-mint-light text-mint-ink'
                              : 'bg-butter/70 text-butter-ink'
                          }`}
                        >
                          {ord.isPaid ? 'PAID' : ord.statusLabel}
                        </span>
                        {upgradeCredit > 0 && (
                          <span className="chip bg-lav-light px-2.5 py-0.5 text-[10px] text-rose-deep">
                            UPGRADE · {ord.currencySymbol}{upgradeCredit.toLocaleString('en-IN')} credit
                          </span>
                        )}
                      </div>
                      <strong className="mt-0.5 block truncate text-base font-extrabold text-ink group-hover:text-rose-deep">
                        {ord.title}
                      </strong>
                      {ord.items.some((it) => it.bundleItems && it.bundleItems.length > 0) && (
                        <span className="mt-0.5 block truncate text-[11px] font-medium text-muted2">
                          Includes:{' '}
                          {ord.items
                            .flatMap((it) => it.bundleItems || [])
                            .map((b) => b.title || b.slug)
                            .filter(Boolean)
                            .join(' + ')}
                        </span>
                      )}
                      <span className="mt-0.5 block text-xs font-semibold text-muted">
                        {paidDate} · {itemCount} {itemCount === 1 ? 'item' : 'items'} ·{' '}
                        {ord.hasPhysical ? (ord.orderStatus || 'Processing') : 'Digital access'}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <strong className="text-xl font-extrabold text-ink">
                      {ord.currencySymbol}
                      {Number(ord.amount || 0).toLocaleString('en-IN')}
                    </strong>
                    <ChevronRight className="h-5 w-5 text-muted2 transition-transform group-hover:translate-x-0.5 group-hover:text-rose-deep" />
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}

      {/* Gifts You've Sent */}
      <section className="card mt-2 flex flex-col gap-3">
        <strong className="text-base font-extrabold text-ink">Gifts you&apos;ve sent</strong>
        {gifts.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-butter/55 p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-rose-deep shadow-xs">
                <Gift className="h-5 w-5" />
              </span>
              <div>
                <strong className="block text-sm text-ink">Gift Infano to a friend or niece</strong>
                <span className="text-xs font-semibold text-muted">
                  Send a course or book with a personal note.
                </span>
              </div>
            </div>
            <Link href="/dashboard/parent/shop" className="btn-ghost min-h-[40px] px-4 text-xs">
              Browse gifts
            </Link>
          </div>
        ) : (
          gifts.map((g: any) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-butter/55 p-4"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-rose-deep shadow-xs">
                  <Gift className="h-5 w-5" />
                </span>
                <div>
                  <strong className="block text-sm text-ink">
                    {g.recipientName ? `For ${g.recipientName}` : 'Gift order'} · {g.orderCode || g.id.slice(0, 8)}
                  </strong>
                  <span className="text-xs font-semibold text-butter-gold">
                    {g.giftClaimedAt ? 'Accepted' : 'Sent · awaiting claim'}
                  </span>
                </div>
              </div>
              <Link href="/dashboard/parent/preview" className="text-xs font-extrabold text-rose-deep underline">
                Preview what she sees
              </Link>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
