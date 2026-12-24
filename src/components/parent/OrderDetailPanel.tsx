'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ExternalLink,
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
import {
  normalizeParentOrders,
  formatProductCategoryLabel,
  type RawBundleItem,
} from '@/features/parent/lib/orders-utils';
import { ParentSpaceService } from '@/services/parent-space.service';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

function getBundleItemImage(item: RawBundleItem): string {
  const slug = String(item.slug || '').toLowerCase();
  const type = String(item.type || '').toUpperCase();
  if (slug.includes('workbook') || type === 'WORKBOOK') return '/all-products-template/img/cover-fg.webp';
  if (slug.includes('hernext') || slug.includes('course') || type === 'COURSE') {
    return '/all-products-template/img/hernext-course.png';
  }
  if (slug.includes('bubble')) return '/all-products-template/img/cover-bb.webp';
  if (slug.includes('awkward-age') || type === 'BOOK' || type === 'EBOOK') {
    return '/all-products-template/img/cover-aa.webp';
  }
  return '/img/cover-aa.webp';
}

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

  const progressPercent = (stepIdx / (steps.length - 1)) * 100;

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

  const paymentDisplay = (ord.paymentMethod || (ord.isPaid ? 'Online Payment' : 'Cash on Delivery'))
    .replace(/\s*via\s*razorpay/gi, '')
    .trim();

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/dashboard/parent/orders"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-bold text-rose-deep hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all orders
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(320px,1fr)]">
        {/* ONE Unified Order Card */}
        <article className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          {/* Header Meta Strip — clean, no duplicated product title or total */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-gradient-to-r from-[#F6FBF8] via-white to-[#FCF6F8] px-6 py-4 sm:px-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="font-mono text-sm font-extrabold tracking-tight text-ink">
                {ord.orderCode}
              </span>
              <span
                className={`chip px-2.5 py-0.5 text-[10px] ${
                  ord.isPaid ? 'bg-mint-deep text-white' : 'bg-butter text-butter-ink'
                }`}
              >
                {ord.isPaid ? 'PAID' : ord.statusLabel}
              </span>
              <span className="text-xs font-semibold text-muted">
                {placedDate} · {paymentDisplay}
              </span>
            </div>

            <DownloadInvoiceButton
              order={ord}
              label="Invoice PDF"
              className="btn-ghost min-h-[38px] px-4 text-xs"
            />
          </div>

          {/* Items Section */}
          <div className="divide-y divide-line px-6 py-2 sm:px-7">
            {ord.items.map((item, idx) => {
              const isUpgrade =
                item.type === 'COMBO' && item.catalogPrice && item.unitPrice < item.catalogPrice;
              const creditApplied =
                isUpgrade && item.catalogPrice
                  ? Math.round((item.catalogPrice - item.unitPrice) * 100) / 100
                  : 0;
              const mainCategoryLabel = formatProductCategoryLabel(item.type, item.format);
              const mainImageSrc = item.imageUrl || '/img/cover-aa.webp';
              const isCombo = Boolean(item.bundleItems && item.bundleItems.length > 0);

              return (
                <div key={`${item.productId || item.title}-${idx}`} className="py-5">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-center gap-5">
                      {/* Soft padded frame with object-contain so combo artwork is never cropped */}
                      <div className="grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-[#FBF6F8] p-2 sm:h-32 sm:w-32">
                        <img
                          src={mainImageSrc}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {mainCategoryLabel && (
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-deep">
                              {mainCategoryLabel}
                            </span>
                          )}
                          {creditApplied > 0 && (
                            <span className="rounded-full bg-lav-light px-2.5 py-0.5 text-[10px] font-bold text-rose-deep">
                              Upgrade · {ord.currencySymbol}
                              {creditApplied.toLocaleString('en-IN')} credit applied
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 text-xl font-extrabold leading-snug text-ink sm:text-2xl">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-muted">
                          Quantity: {item.quantity}
                          {isCombo ? ` · ${item.bundleItems!.length} products included` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      {creditApplied > 0 && item.catalogPrice && (
                        <span className="block text-sm font-semibold text-muted2 line-through">
                          {ord.currencySymbol}
                          {item.catalogPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                      <strong className="text-2xl font-extrabold text-ink">
                        {ord.currencySymbol}
                        {Number(item.lineTotal || item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>

                  {/* Included individual products inside combo */}
                  {isCombo && (
                    <div className="mt-5 border-t border-dashed border-line pt-4">
                      <span className="mb-3 block text-[11px] font-extrabold uppercase tracking-wider text-muted2">
                        What’s included
                      </span>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {item.bundleItems!.map((b, bIdx) => {
                          const categoryLabel = formatProductCategoryLabel(b.type, b.format);
                          const imgSrc = getBundleItemImage(b);
                          return (
                            <div
                              key={`${b.slug || b.title}-${bIdx}`}
                              className="flex items-center gap-3 rounded-2xl bg-paper p-3"
                            >
                              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-line/70 bg-white p-1">
                                <img
                                  src={imgSrc}
                                  alt={b.title || b.slug || 'Included product'}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <strong className="line-clamp-2 text-xs font-extrabold leading-snug text-ink">
                                  {b.title || b.slug}
                                </strong>
                                {categoryLabel && (
                                  <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                                    {categoryLabel}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Integrated Delivery & Access Footer inside the same card */}
          {(ord.hasPhysical || ord.hasDigital) && (
            <div className="border-t border-line bg-[#FCFAF9] px-6 py-5 sm:px-7">
              {ord.hasPhysical && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      <Truck className="h-4 w-4 text-rose-deep" />
                      Delivery status
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {ord.awbNumber ? (
                        <a
                          href={`https://www.delhivery.com/track-v2/package/${encodeURIComponent(ord.awbNumber)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-ink hover:text-rose-deep hover:underline"
                        >
                          AWB {ord.awbNumber}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="font-semibold text-muted2">Standard courier</span>
                      )}
                      <Link
                        href={`/dashboard/parent/track/${encodeURIComponent(ord.id)}`}
                        className="font-bold text-rose-deep hover:underline"
                      >
                        Track →
                      </Link>
                    </div>
                  </div>

                  {/* Clean horizontal stepper with connecting line */}
                  <div className="relative mt-4">
                    <div className="absolute left-[12.5%] right-[12.5%] top-4 h-1 rounded-full bg-mist" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-mint-deep transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="relative grid grid-cols-4 gap-2 text-center">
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
                                  ? 'border-2 border-mint-deep bg-white text-mint-deep'
                                  : 'bg-mist text-muted2'
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                            </span>
                            <span className={`text-[11px] font-bold ${done || current ? 'text-ink' : 'text-muted2'}`}>
                              {label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {ord.addressText && (
                    <p className="mt-3 text-xs font-medium text-muted">
                      Shipping to: <span className="font-semibold text-ink">{ord.addressText}</span>
                    </p>
                  )}
                </div>
              )}

              {ord.hasDigital && (
                <div
                  className={`flex items-center gap-3 ${ord.hasPhysical ? 'mt-4 border-t border-line pt-4' : ''}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lav-light text-rose-deep">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="text-xs">
                    <strong className="font-extrabold text-ink">Digital access active</strong>
                    <span className="ml-1.5 text-muted">
                      {ord.accessText || `Unlocked in ${f.kid.name}’s space with lifetime access.`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </article>

        {/* ONE Unified Summary + Refund & Support Sidebar */}
        <aside className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card lg:sticky lg:top-24">
          {/* Payment Summary */}
          <div className="p-6">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted2">
              Payment summary
            </h3>
            <dl className="mt-4 flex flex-col gap-2.5 text-sm">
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
              <div className="mt-1 flex justify-between border-t border-line pt-3 text-lg font-extrabold text-ink">
                <dt>Total paid</dt>
                <dd>
                  {ord.currencySymbol}
                  {Number(ord.amount || 0).toLocaleString('en-IN')}
                </dd>
              </div>
            </dl>
          </div>

          {/* Per-Order Refund & Support */}
          <div className="flex flex-col gap-4 border-t border-line bg-[#FCFAF9] p-6">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-deep" />
              <div>
                <h3 className="text-sm font-extrabold text-ink">Refund &amp; support</h3>
                <p className="mt-0.5 text-xs text-muted">
                  For order <span className="font-mono font-bold text-ink">{ord.orderCode}</span>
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
                  className="btn-ghost w-full bg-white"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Request a refund
                </button>
              </>
            ) : (
              <p className="rounded-2xl bg-white p-3 text-xs leading-relaxed text-muted">
                {ord.isPaid
                  ? 'The 7-day self-service refund window for this order has closed.'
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
              className="text-center text-xs font-bold text-rose-deep underline underline-offset-4 hover:text-rose"
            >
              Problem with this order?
            </button>
          </div>
        </aside>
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
