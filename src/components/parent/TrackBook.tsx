'use client';

import Link from 'next/link';
import { Package, Truck, MapPin, Receipt, ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useFamily } from '@/components/shell/family-context';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders, type RawShopOrder } from '@/features/parent/lib/orders-utils';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

const STEPS = [
  { key: 'PLACED', label: 'Order placed', hint: 'We received your order.' },
  { key: 'PROCESSING', label: 'Packed with care', hint: 'Preparing your parcel in plain packaging.' },
  { key: 'SHIPPED', label: 'Shipped', hint: 'Handed over to our courier partner.' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery', hint: 'Arriving soon at your doorstep.' },
  { key: 'DELIVERED', label: 'Delivered', hint: 'Reached your doorstep.' },
] as const;

export function TrackBook({ orderId }: { orderId?: string }) {
  const user = useAuthStore((s) => s.user);
  const f = useFamily();
  const { data: ordersSummary, isLoading, isError, refetch } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);
  const physicalOrders = orders.filter((order) => order.hasPhysical);
  const latest = orderId ? physicalOrders.find((order) => order.id === orderId) : physicalOrders[0];

  const currentIdx = latest
    ? Math.max(0, STEPS.findIndex((s) => s.key === String(latest.orderStatus || '').toUpperCase()))
    : 0;
  const delivered = currentIdx === STEPS.length - 1;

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
      <div className="card max-w-3xl flex flex-col items-start gap-3">
        <p className="text-sm font-semibold text-ink">
          {orderId ? 'No shipment found for this order.' : 'There are no paperback orders to track yet.'}
        </p>
        <Link href="/dashboard/parent/orders" className="btn-ghost text-sm">
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
      </div>
    );
  }

  const primaryItem = latest.items[0];
  const coverImage = primaryItem?.imageUrl || '/img/cover-aa.webp';
  const orderDate = latest.createdAt
    ? new Date(latest.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';
  const rawOrder = latest.source === 'SHOP' ? (latest.raw as RawShopOrder) : null;
  const fullAddress =
    rawOrder?.shippingAddress
      ? [
          rawOrder.shippingAddress,
          rawOrder.city,
          rawOrder.state,
          rawOrder.pincode,
        ]
          .filter(Boolean)
          .join(', ')
      : latest.addressText;

  return (
    <div className="grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,1fr)]">
      {/* Left Column: Status Banner + Timeline */}
      <section className="flex flex-col gap-5">
        <div
          className={`relative overflow-hidden rounded-[26px] border border-line p-5 sm:p-6 ${
            delivered
              ? 'bg-gradient-to-br from-mint-light via-[#EDF7F3] to-white'
              : 'bg-gradient-to-br from-[#FFF6D6] via-[#FFF9E6] to-white'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
              <img
                src={coverImage}
                alt={primaryItem?.title || latest.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] ${
                    delivered
                      ? 'bg-mint-deep text-white'
                      : 'bg-[#8A6410]/15 text-[#7A5A10]'
                  }`}
                >
                  {delivered ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Truck className="h-3.5 w-3.5" />}
                  {delivered ? 'Delivered' : STEPS[currentIdx]?.label || 'On its way'}
                </span>
                {latest.awbNumber && (
                  <a
                    href={`https://www.delhivery.com/track-v2/package/${encodeURIComponent(latest.awbNumber)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-ink border border-line hover:border-rose-deep hover:text-rose-deep transition-colors"
                  >
                    AWB: {latest.awbNumber}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <h2 className="h-display mt-2 text-2xl text-ink leading-snug">{latest.title}</h2>
              <p className="mt-1 text-sm text-muted-plum">
                {delivered
                  ? 'Delivered in plain, discreet packaging.'
                  : 'Arrives within 6–7 days in plain, discreet packaging.'}
              </p>
            </div>
          </div>
        </div>

        {/* Step-by-step Delivery Tracker */}
        <div className="card rounded-[26px] p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
              <Package className="h-4 w-4 text-rose-deep" />
              Shipment progress
            </h3>
            {orderDate && <span className="text-xs font-semibold text-muted2">Ordered {orderDate}</span>}
          </div>

          <ol aria-label="Delivery steps" className="flex flex-col">
            {STEPS.map((step, i) => {
              const done = i <= currentIdx;
              const isCurrent = i === currentIdx;
              const isLast = i === STEPS.length - 1;
              return (
                <li key={step.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-extrabold transition-colors ${
                        done
                          ? 'bg-mint-deep text-white shadow-xs'
                          : 'bg-mist text-muted2 border border-line'
                      }`}
                    >
                      {done ? '✓' : i + 1}
                    </span>
                    {!isLast && (
                      <span
                        className={`my-1 min-h-[28px] w-[3px] flex-1 rounded-full ${
                          i < currentIdx ? 'bg-mint-deep' : 'bg-line2'
                        }`}
                      />
                    )}
                  </div>
                  <div className={isLast ? 'pt-1' : 'pb-5 pt-1'}>
                    <div className={`text-sm font-extrabold ${done ? 'text-ink' : 'text-muted2'}`}>
                      {step.label}
                      {isCurrent && !delivered && (
                        <span className="ml-2 rounded-full bg-rose-blush px-2 py-0.5 text-[10px] font-bold text-rose-deep">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted2">{step.hint}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {delivered && (
          <div className="flex flex-col gap-2 rounded-[22px] bg-mint-light p-5 border border-mint-deep/15">
            <strong className="text-sm text-ink">Read it together</strong>
            <span className="text-sm text-muted-plum">
              The Gigi book and HerNext were made to go together. Read a chapter at bedtime, then let{' '}
              {f.kid.name} explore her space.
            </span>
            <Link href="/dashboard/parent" className="text-sm font-bold text-rose-deep hover:underline">
              Go to parent space →
            </Link>
          </div>
        )}
      </section>

      {/* Right Column: Actual Product & Order Details */}
      <aside className="card rounded-[26px] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted2">
              Order details
            </span>
            <strong className="mt-0.5 block text-base font-extrabold text-ink font-mono">
              #{latest.orderCode || latest.id.slice(0, 8)}
            </strong>
          </div>
          <span className="chip bg-mint-light text-mint-ink text-[11px] font-extrabold">
            {latest.statusLabel}
          </span>
        </div>

        {/* Actual Ordered Items */}
        <div className="space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-muted2">
            Items ({latest.items.length || 1})
          </div>
          <div className="space-y-2.5">
            {(latest.items.length > 0
              ? latest.items
              : [{ productId: latest.id, productCode: latest.orderCode, title: latest.title, type: 'BOOK', format: 'PHYSICAL', quantity: 1, unitPrice: latest.amount, lineTotal: latest.amount, imageUrl: coverImage }]
            ).map((item, idx) => (
              <div
                key={`${item.productId || idx}`}
                className="flex items-center gap-3 rounded-2xl bg-paper p-3 border border-line/60"
              >
                <img
                  src={item.imageUrl || coverImage}
                  alt={item.title}
                  className="h-12 w-10 shrink-0 rounded-lg object-cover bg-white border border-line"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-ink truncate">{item.title}</div>
                  <div className="text-xs text-muted2">
                    Qty: {item.quantity} · {item.format === 'DIGITAL' ? 'Digital' : 'Paperback'}
                  </div>
                </div>
                <div className="text-sm font-extrabold text-ink shrink-0">
                  {latest.currencySymbol}
                  {Number(item.lineTotal || 0).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Price Summary */}
        <div className="space-y-1.5 border-t border-line pt-4 text-xs">
          {latest.discountAmount > 0 && (
            <div className="flex justify-between text-mint-deep font-semibold">
              <span>Discount</span>
              <span>−{latest.currencySymbol}{latest.discountAmount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-muted">
            <span>Shipping</span>
            <span className="font-semibold text-ink">
              {latest.shippingCharge > 0
                ? `${latest.currencySymbol}${latest.shippingCharge.toLocaleString('en-IN')}`
                : 'Free'}
            </span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-ink pt-1.5 border-t border-line/70">
            <span>Total ({latest.paymentMethod})</span>
            <span>
              {latest.currencySymbol}
              {Number(latest.amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Delivery Address */}
        {fullAddress && (
          <div className="border-t border-line pt-4 space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-muted2 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-rose-deep" />
              Delivery address
            </div>
            <p className="text-sm text-ink leading-relaxed">{fullAddress}</p>
          </div>
        )}

        <div className="flex flex-col gap-2.5 pt-1">
          <Link
            href={`/dashboard/parent/orders/${encodeURIComponent(latest.id)}/invoice`}
            className="btn-ghost w-full justify-center text-sm"
          >
            <Receipt className="h-4 w-4" />
            View invoice
          </Link>
          <Link
            href="/dashboard/parent/orders"
            className="text-center text-xs font-bold text-rose-deep hover:underline"
          >
            Back to all orders
          </Link>
        </div>
      </aside>
    </div>
  );
}
