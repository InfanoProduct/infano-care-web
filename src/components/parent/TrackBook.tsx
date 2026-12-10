'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { useFamily } from '@/components/shell/family-context';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders } from '@/features/parent/lib/orders-utils';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export function TrackBook({ orderId }: { orderId?: string }) {
  const user = useAuthStore((s) => s.user);
  const f = useFamily();
  const { data: ordersSummary, isLoading, isError, refetch } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);
  const physicalOrders = orders.filter((order) => order.hasPhysical);
  const latest = orderId ? physicalOrders.find((order) => order.id === orderId) : physicalOrders[0];

  const steps = ['PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;
  const labels = ['Order placed', 'Packed with care', 'Shipped', 'Delivered'] as const;
  const currentIdx = latest ? Math.max(0, steps.indexOf(String(latest.orderStatus || '').toUpperCase() as (typeof steps)[number])) : 0;
  const delivered = currentIdx === 3;

  if (isLoading) {
    return <SectionSkeleton variant="list" />;
  }
  if (isError) {
    return (
      <div role="alert" className="card max-w-3xl">
        Delivery status couldn’t load.{' '}
        <button type="button" className="btn ml-2" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }
  if (!latest) {
    return (
      <div className="card max-w-3xl">
        {orderId ? 'No shipment found for this order.' : 'There are no print orders to track yet.'}
      </div>
    );
  }

  return (
    <div className="grid max-w-4xl items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,1fr)]">
      <section className="flex flex-col gap-4">
        <div
          className={`flex items-center gap-4 rounded-[26px] p-5 ${
            delivered ? 'bg-mint-light' : 'bg-butter'
          }`}
        >
          <svg width="86" height="100" viewBox="0 0 86 100" aria-hidden="true" className="flex-none">
            <rect x="8" y="6" width="66" height="88" rx="8" fill="#F4A3B4" />
            <rect x="8" y="6" width="12" height="88" rx="4" fill="#E8738A" />
            <circle cx="48" cy="40" r="16" fill="#FFF4C7" />
            <circle cx="38" cy="28" r="6" fill="#3D2C4A" />
            <circle cx="58" cy="28" r="6" fill="#3D2C4A" />
            <circle cx="48" cy="42" r="10" fill="#D9A07E" />
            <rect x="26" y="66" width="40" height="6" rx="3" fill="#FFFFFF" />
            <rect x="32" y="76" width="28" height="5" rx="2.5" fill="#FFFFFF" opacity=".7" />
          </svg>
          <div>
            <div className={`text-xs font-bold uppercase tracking-[.08em] ${delivered ? 'text-mint-ink' : 'text-butter-gold'}`}>
              {delivered ? 'DELIVERED' : 'ON ITS WAY'}
            </div>
            <h2 className="h-display mt-0.5 text-2xl">{latest.title}</h2>
            <p className="mt-1 text-sm text-muted-plum">
              {delivered
                ? 'Delivered in plain packaging.'
                : 'Arrives within 6–7 days in plain packaging.'}
            </p>
          </div>
        </div>

        <ol aria-label="Delivery steps" className="card flex flex-col">
          {steps.map((step, i) => {
            const done = i <= currentIdx;
            const isLast = i === steps.length - 1;
            return (
              <li key={step} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span
                    className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                      done ? 'bg-mint-deep text-white' : 'bg-mist text-muted2'
                    }`}
                  >
                    {done ? '✓' : i + 1}
                  </span>
                  {!isLast && (
                    <span className={`min-h-[22px] w-[3px] flex-1 ${i < currentIdx ? 'bg-mint-deep' : 'bg-line2'}`} />
                  )}
                </div>
                <div className={isLast ? '' : 'pb-3.5'}>
                  <div className={`text-sm font-bold ${done ? 'text-ink' : 'text-muted2'}`}>{labels[i]}</div>
                </div>
              </li>
            );
          })}
        </ol>

        {delivered && (
          <div className="flex flex-col gap-2 rounded-[22px] bg-mint-light p-4">
            <strong className="text-sm">Read it together</strong>
            <span className="text-sm text-muted-plum">
              The Gigi book and HerNext were made to go together. Read a chapter at bedtime, then let {f.kid.name} explore her space.
            </span>
            <Link href="/dashboard/parent" className="text-sm font-bold text-rose-deep hover:underline">
              Go to parent space →
            </Link>
          </div>
        )}
      </section>

      <aside className="card flex flex-col gap-3">
        <strong className="text-base">Order details</strong>
        <span className="text-sm text-muted-plum">
          Order #{latest.orderCode || latest.id.slice(0, 8)}
        </span>
        {latest.addressText && <p className="text-sm text-muted">{latest.addressText}</p>}
        <Link href={`/dashboard/orders/${encodeURIComponent(latest.id)}`} className="btn-ghost text-sm">
          View order details
        </Link>
      </aside>
    </div>
  );
}
