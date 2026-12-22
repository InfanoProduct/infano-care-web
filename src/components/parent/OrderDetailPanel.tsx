'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Package,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { DownloadInvoiceButton } from '@/components/invoice/DownloadInvoiceButton';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/auth-store';
import { useFamily } from '@/components/shell/family-context';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders, formatProductCategoryLabel } from '@/features/parent/lib/orders-utils';
import { ParentSpaceService } from '@/services/parent-space.service';
import { Cover } from '@/components/ui/primitives';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export function OrderDetailPanel({ orderId }: { orderId?: string }) {
  const user = useAuthStore((s) => s.user);
  const f = useFamily();
  const { data: ordersSummary, isLoading, isError, refetch } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);
  const ord = orderId ? orders.find((o) => o.id === orderId) : undefined;

  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return <SectionSkeleton variant="list" />;
  }

  if (isError) {
    return (
      <div role="alert" className="card">
        Could not load this order.{' '}
        <button type="button" className="btn ml-2" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    );
  }

  if (!ord) {
    return (
      <div className="card flex flex-col items-center gap-3 py-12 text-center">
        <Package className="h-10 w-10 text-muted2" />
        <p className="text-lg font-extrabold text-ink">Order not found</p>
        <p className="text-sm text-muted">We couldn’t find this order in your account.</p>
        <Link href="/dashboard/parent/orders" className="btn mt-2">
          Back to Orders
        </Link>
      </div>
    );
  }

  const placedDate = ord.createdAt
    ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const daysSinceOrder = ord.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(ord.createdAt).getTime()) / (1000 * 60 * 60 * 24)))
    : 999;
  const daysLeft = Math.max(0, 7 - daysSinceOrder);
  const isRefundWindowOpen = ord.isPaid && daysSinceOrder <= 7;
  const hasExistingRefund = Boolean(
    (ordersSummary?.refunds || []).some((r: any) => r.orderId === ord.id)
  );

  const steps = ['Ordered', 'Shipped', 'Out for delivery', 'Delivered'];
  const stUpper = String(ord.orderStatus || '').toUpperCase();
  const stepIdx =
    stUpper === 'DELIVERED'
      ? 3
      : stUpper === 'OUT_FOR_DELIVERY'
      ? 2
      : stUpper === 'SHIPPED'
      ? 1
      : 0;

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    try {
      setSubmitting(true);
      await ParentSpaceService.requestRefund(ord.id, {
        reason: reason.trim(),
        feedback: notes.trim() || undefined,
        dataOption: 'keep',
      });
      toast.success('Refund request submitted. Our team will respond shortly.');
      setShowRefundModal(false);
      setReason('');
      setNotes('');
      await refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Could not submit refund request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    try {
      setSubmitting(true);
      await ParentSpaceService.reportOrderIssue(ord.id, {
        issueType: reason.trim(),
        notes: notes.trim() || undefined,
      });
      toast.success('Issue reported. Support will follow up soon.');
      setShowIssueModal(false);
      setReason('');
      setNotes('');
    } catch (err: any) {
      toast.error(err?.message || 'Could not report issue.');
    } finally {
      setSubmitting(false);
    }
  };

  const paymentDisplay =
    ord.paymentMethod || (ord.isPaid ? 'Online Payment' : 'Cash on Delivery');

  return (
    <div className="flex flex-col gap-5">
      {/* Top breadcrumb + quick action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/parent/orders"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-deep hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all orders
        </Link>
        <DownloadInvoiceButton
          order={ord}
          label="Download invoice PDF"
          className="btn-ghost min-h-[42px] px-4 text-sm"
        />
      </div>

      {/* Main layout */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)]">
        {/* Left column */}
        <div className="flex flex-col gap-5">
          {/* Order summary header */}
          <article className="overflow-hidden rounded-[26px] border border-line bg-white shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-mint-light via-[#EDF7F3] to-mint-light/70 p-5">
              <div>
                <span className="eyebrow text-muted2">ORDER {ord.orderCode}</span>
                <h2 className="mt-0.5 text-xl font-extrabold text-ink">{ord.title}</h2>
                <p className="mt-1 text-xs font-semibold text-muted">
                  Placed on {placedDate} · {paymentDisplay}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <strong className="text-2xl font-extrabold text-ink">
                  {ord.currencySymbol}
                  {Number(ord.amount || 0).toLocaleString('en-IN')}
                </strong>
                <span className="chip bg-mint-deep px-3 py-0.5 text-[11px] text-white">
                  {ord.isPaid ? 'PAID' : ord.statusLabel}
                </span>
              </div>
            </div>

            {/* Items list */}
            <div className="divide-y divide-line p-5">
              <h3 className="pb-3 text-xs font-black uppercase tracking-wider text-muted2">
                Items in this order
              </h3>
              {ord.items.map((item, idx) => {
                const isUpgrade =
                  item.type === 'COMBO' && item.catalogPrice && item.unitPrice < item.catalogPrice;
                const creditApplied =
                  isUpgrade && item.catalogPrice
                    ? Math.round((item.catalogPrice - item.unitPrice) * 100) / 100
                    : 0;
                return (
                <div
                  key={`${item.productId || item.title}-${idx}`}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-rose-pink/60 shadow-2xs">
                      <Cover src={item.imageUrl || '/img/cover-aa.webp'} alt={item.title} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-sm font-extrabold text-ink">
                        {item.title}
                      </strong>
                      <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span>Qty: {item.quantity}</span>
                        {formatProductCategoryLabel(item.type, item.format) && (
                          <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-bold tracking-wide text-muted2">
                            {formatProductCategoryLabel(item.type, item.format)}
                          </span>
                        )}
                        {creditApplied > 0 && (
                          <span className="rounded-full bg-lav-light px-2 py-0.5 text-[10px] font-bold text-rose-deep">
                            Bundle upgrade · {ord.currencySymbol}{creditApplied.toLocaleString('en-IN')} already-paid credit
                          </span>
                        )}
                      </span>
                      {item.bundleItems && item.bundleItems.length > 0 && (
                        <div className="mt-2 rounded-xl bg-paper px-3 py-2">
                          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-muted2">
                            Included in this combo
                          </span>
                          <ul className="mt-1 flex flex-col gap-1">
                            {item.bundleItems.map((b, bIdx) => {
                              const categoryLabel = formatProductCategoryLabel(b.type, b.format);
                              return (
                                <li key={`${b.slug || b.title}-${bIdx}`} className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                                  <Check className="h-3 w-3 shrink-0 text-mint-deep" />
                                  <span>{b.title || b.slug}</span>
                                  {categoryLabel && (
                                    <span className="text-[10px] font-bold text-muted2">
                                      · {categoryLabel}
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    {creditApplied > 0 && item.catalogPrice && (
                      <span className="block text-xs font-semibold text-muted2 line-through">
                        {ord.currencySymbol}{item.catalogPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                    <strong className="text-sm font-extrabold text-ink">
                      {ord.currencySymbol}
                      {Number(item.lineTotal || item.unitPrice * item.quantity).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
                );
              })}
            </div>
          </article>

          {/* Delivery Tracker (physical orders) */}
          {ord.hasPhysical && (
            <section className="card flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-rose-deep" />
                  <strong className="text-base font-extrabold text-ink">Delivery status</strong>
                </div>
                <span className="text-xs font-semibold text-muted2">
                  {ord.awbNumber ? `AWB ${ord.awbNumber}` : 'Standard courier'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {steps.map((label, idx) => {
                  const done = idx < stepIdx || (idx === 3 && stepIdx === 3);
                  const current = idx === stepIdx && stepIdx < 3;
                  return (
                    <div key={label} className="flex flex-col items-center gap-1.5">
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold ${
                          done
                            ? 'bg-mint-deep text-white'
                            : current
                            ? 'bg-butter text-butter-ink ring-2 ring-butter-mid'
                            : 'bg-mist text-muted2'
                        }`}
                      >
                        {done ? <Check className="h-4 w-4" /> : idx + 1}
                      </span>
                      <span className={`text-xs font-bold ${done || current ? 'text-ink' : 'text-muted2'}`}>
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                <span>Delivering to: {ord.addressText || 'Shipping address on file'}</span>
                <Link
                  href={`/dashboard/parent/track/${encodeURIComponent(ord.id)}`}
                  className="font-bold text-rose-deep underline underline-offset-2"
                >
                  Open full tracker →
                </Link>
              </div>
            </section>
          )}

          {/* Digital access info */}
          {ord.hasDigital && (
            <section className="card flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-lav-light text-rose-deep">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <strong className="block text-sm font-extrabold text-ink">Instant digital access</strong>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  {ord.accessText || `Unlocked in ${f.kid.name}’s space with lifetime access.`}
                </p>
              </div>
            </section>
          )}
        </div>

        {/* Right column: Price Summary + This Order's Refund & Support */}
        <div className="flex flex-col gap-5">
          {/* Price breakdown */}
          <aside className="card flex flex-col gap-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-muted2">
              Payment summary
            </h3>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="font-bold text-ink">
                  {ord.currencySymbol}
                  {Number(ord.subtotal || ord.amount || 0).toLocaleString('en-IN')}
                </dd>
              </div>
              {ord.discountAmount > 0 && (
                <div className="flex justify-between text-mint-deep">
                  <dt>Discount</dt>
                  <dd className="font-bold">
                    −{ord.currencySymbol}
                    {Number(ord.discountAmount).toLocaleString('en-IN')}
                  </dd>
                </div>
              )}
              {ord.hasPhysical && (
                <div className="flex justify-between text-muted">
                  <dt>Shipping</dt>
                  <dd className="font-bold text-ink">
                    {ord.shippingCharge > 0
                      ? `${ord.currencySymbol}${Number(ord.shippingCharge).toLocaleString('en-IN')}`
                      : 'Free'}
                  </dd>
                </div>
              )}
              {ord.codCharge > 0 && (
                <div className="flex justify-between text-muted">
                  <dt>COD fee</dt>
                  <dd className="font-bold text-ink">
                    {ord.currencySymbol}
                    {Number(ord.codCharge).toLocaleString('en-IN')}
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-2.5 text-base font-extrabold text-ink">
                <dt>Total</dt>
                <dd>
                  {ord.currencySymbol}
                  {Number(ord.amount || 0).toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
          </aside>

          {/* Per-order Refund Card */}
          <aside className="card flex flex-col gap-3.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-deep" />
              <div>
                <h3 className="text-base font-extrabold text-ink">Refund &amp; support</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Applies specifically to order <strong>{ord.orderCode}</strong>.
                </p>
              </div>
            </div>

            {hasExistingRefund ? (
              <div className="rounded-2xl bg-mint-light/70 p-3 text-xs font-bold text-mint-ink">
                A refund request has already been submitted for this order.
              </div>
            ) : isRefundWindowOpen ? (
              <>
                <div>
                  <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
                    {Array.from({ length: 7 }, (_, i) => (
                      <span
                        key={i}
                        className={`h-2 rounded-full ${i < daysSinceOrder ? 'bg-mist' : 'bg-mint-deep'}`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs font-extrabold text-mint-deep">
                    {daysLeft === 0
                      ? 'Last day of your 7-day refund window'
                      : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left in your 7-day refund window`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReason('Not the right fit right now');
                    setNotes('');
                    setShowRefundModal(true);
                  }}
                  className="btn-ghost w-full"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Request a refund
                </button>
              </>
            ) : (
              <p className="rounded-2xl bg-paper p-3 text-xs leading-relaxed text-muted">
                {ord.isPaid
                  ? 'The 7-day self-service refund window for this order has closed. You can still reach out if something went wrong.'
                  : 'Refund requests become available once payment is completed.'}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setReason('Delivery / Access issue');
                setNotes('');
                setShowIssueModal(true);
              }}
              className="text-center text-sm font-bold text-rose-deep underline underline-offset-4 hover:text-rose"
            >
              Problem with this order?
            </button>
          </aside>
        </div>
      </div>

      {/* Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-label="Request a refund">
          <form onSubmit={handleRefundSubmit} className="w-full max-w-md animate-pop rounded-[28px] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="h-display text-xl">Request a refund</h3>
              <button type="button" onClick={() => setShowRefundModal(false)} className="rounded-full p-1.5 hover:bg-mist">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">Order {ord.orderCode} · {ord.title}</p>
            <div className="mt-4 flex flex-col gap-3">
              <input
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for refund"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm font-semibold"
              />
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any extra details (optional)"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowRefundModal(false)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn">
                {submitting ? 'Submitting…' : 'Submit request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Issue Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-label="Report an issue">
          <form onSubmit={handleIssueSubmit} className="w-full max-w-md animate-pop rounded-[28px] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="h-display text-xl">Report an issue</h3>
              <button type="button" onClick={() => setShowIssueModal(false)} className="rounded-full p-1.5 hover:bg-mist">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">Order {ord.orderCode} · {ord.title}</p>
            <div className="mt-4 flex flex-col gap-3">
              <input
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Issue type"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm font-semibold"
              />
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us what happened"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setShowIssueModal(false)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn">
                {submitting ? 'Sending…' : 'Send report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
