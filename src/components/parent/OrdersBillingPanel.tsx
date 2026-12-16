'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, Download, Gift, ShoppingBag, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/auth-store';
import { useFamily } from '@/components/shell/family-context';
import { useParentOrdersSummary } from '@/hooks/use-parent-space-data';
import { normalizeParentOrders, type UnifiedParentOrder } from '@/features/parent/lib/orders-utils';
import { ParentSpaceService } from '@/services/parent-space.service';
import { Cover } from '@/components/ui/primitives';
import { SectionSkeleton } from '@/components/common/SectionSkeleton';

export function OrdersBillingPanel() {
  const user = useAuthStore((s) => s.user);
  const f = useFamily();
  const { data: ordersSummary, isLoading, refetch } = useParentOrdersSummary(user?.id);
  const orders = normalizeParentOrders(ordersSummary);

  const [refundOrder, setRefundOrder] = useState<UnifiedParentOrder | null>(null);
  const [issueOrder, setIssueOrder] = useState<UnifiedParentOrder | null>(null);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const primaryOrder = orders[0] || null;
  const gifts = (ordersSummary?.orders || []).filter((o: any) => o.isGift);

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrder || !reason.trim()) return;
    try {
      setSubmitting(true);
      await ParentSpaceService.requestRefund(refundOrder.id, {
        reason: reason.trim(),
        feedback: notes.trim() || undefined,
        dataOption: 'keep',
      });
      toast.success('Refund request submitted. Our team will respond shortly.');
      setRefundOrder(null);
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
    if (!issueOrder || !reason.trim()) return;
    try {
      setSubmitting(true);
      await ParentSpaceService.reportOrderIssue(issueOrder.id, {
        issueType: reason.trim(),
        notes: notes.trim() || undefined,
      });
      toast.success('Issue reported. Support will follow up soon.');
      setIssueOrder(null);
      setReason('');
      setNotes('');
    } catch (err: any) {
      toast.error(err?.message || 'Could not report issue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return <SectionSkeleton variant="list" />;
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-medium text-muted">Receipts, delivery and refunds, all in one place.</p>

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
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(290px,1fr)]">
          {/* Left column: Orders + Delivery + Gifts */}
          <div className="flex flex-col gap-5">
            {orders.map((ord) => {
              const paidDate = ord.createdAt
                ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Completed';
              const method =
                ord.paymentLabel && ord.paymentLabel !== 'Paid with'
                  ? ord.paymentLabel
                  : ord.paymentMethod || 'UPI via Razorpay';
              const access = ord.accessText || `Lifetime · ${f.kid.name}`;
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

              return (
                <div key={ord.id} className="flex flex-col gap-5">
                  {/* Order Receipt Card */}
                  <article className="overflow-hidden rounded-[26px] border border-line bg-white shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-mint-light via-[#EDF7F3] to-mint-light/70 p-5">
                      <div className="flex items-center gap-3.5">
                        <span className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-rose-pink shadow-xs">
                          <Cover src="/img/cover-aa.webp" alt={ord.title} />
                        </span>
                        <div>
                          <span className="eyebrow text-muted2">ORDER {ord.orderCode}</span>
                          <strong className="mt-0.5 block text-lg leading-snug text-ink">{ord.title}</strong>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <strong className="text-2xl font-extrabold text-ink">
                          {ord.currencySymbol}
                          {Number(ord.amount || 0).toLocaleString('en-IN')}
                        </strong>
                        <span className="chip bg-mint-deep px-2.5 py-0.5 text-[11px] text-white">
                          {ord.isPaid ? 'PAID' : ord.statusLabel}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <dl className="grid gap-4 border-b border-line pb-4 sm:grid-cols-3">
                        <div>
                          <dt className="text-xs font-semibold text-muted2">Paid on</dt>
                          <dd className="mt-0.5 text-sm font-bold text-ink">{paidDate}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-muted2">Paid with</dt>
                          <dd className="mt-0.5 text-sm font-bold text-ink">{method}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-muted2">Access</dt>
                          <dd className="mt-0.5 text-sm font-bold text-ink">{access}</dd>
                        </div>
                      </dl>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <Link
                          href={`/dashboard/parent/orders/${encodeURIComponent(ord.id)}/invoice`}
                          className="btn-ghost min-h-[42px] px-4 text-sm"
                        >
                          <Download className="h-4 w-4" />
                          View invoice
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setIssueOrder(ord);
                            setReason('Delivery / Access issue');
                            setNotes('');
                          }}
                          className="text-sm font-bold text-rose-deep underline underline-offset-4 hover:text-rose"
                        >
                          Problem with this order?
                        </button>
                      </div>
                    </div>
                  </article>

                  {/* Physical Delivery Tracker (when order has physical items) */}
                  {ord.hasPhysical && (
                    <section className="card flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-base font-extrabold text-ink">Book delivery</strong>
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
                        <span>Delivering to {ord.addressText || 'address on file'}</span>
                        <Link
                          href={`/dashboard/parent/track/${encodeURIComponent(ord.id)}`}
                          className="font-bold text-rose-deep underline underline-offset-2"
                        >
                          Track parcel →
                        </Link>
                      </div>
                    </section>
                  )}
                </div>
              );
            })}

            {/* Gifts You've Sent */}
            <section className="card flex flex-col gap-3">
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

          {/* Right column: 7-day Happiness Promise */}
          {primaryOrder && (
            <aside className="card flex flex-col gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-ink">7-day happiness promise</h3>
                <p className="mt-1 text-sm text-muted">
                  If it isn&apos;t right for your family, you can request a full refund within 7 days of purchase.
                </p>
              </div>

              <div>
                <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-2 rounded-full ${i < 3 ? 'bg-mist' : 'bg-mint-deep'}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs font-extrabold text-mint-deep">7-day guarantee active</p>
              </div>

              <div className="rounded-2xl bg-rose-blush/60 p-3.5 text-xs leading-relaxed text-muted">
                Before you decide: something not working, or a topic worrying you?{' '}
                <Link href="/dashboard/parent/help" className="font-bold text-rose-deep underline">
                  Talk to us first
                </Link>
                . We often fix it the same day.
              </div>

              <button
                type="button"
                onClick={() => {
                  setRefundOrder(primaryOrder);
                  setReason('Not the right fit right now');
                  setNotes('');
                }}
                className="btn-ghost w-full"
              >
                Request a refund
              </button>
            </aside>
          )}
        </div>
      )}

      {/* Refund Modal */}
      {refundOrder && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-label="Request a refund">
          <form onSubmit={handleRefundSubmit} className="w-full max-w-md animate-pop rounded-[28px] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="h-display text-xl">Request a refund</h3>
              <button type="button" onClick={() => setRefundOrder(null)} className="rounded-full p-1.5 hover:bg-mist">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">Order {refundOrder.orderCode} · {refundOrder.title}</p>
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
                placeholder="Optional feedback for our team"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setRefundOrder(null)} className="btn-ghost">Cancel</button>
              <button type="submit" disabled={submitting} className="btn">
                {submitting ? 'Submitting…' : 'Submit request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Issue Modal */}
      {issueOrder && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" role="dialog" aria-label="Problem with order">
          <form onSubmit={handleIssueSubmit} className="w-full max-w-md animate-pop rounded-[28px] bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="h-display text-xl">Problem with this order?</h3>
              <button type="button" onClick={() => setIssueOrder(null)} className="rounded-full p-1.5 hover:bg-mist">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted">Order {issueOrder.orderCode} · {issueOrder.title}</p>
            <div className="mt-4 flex flex-col gap-3">
              <input
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="What went wrong?"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm font-semibold"
              />
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any details so we can help quickly"
                className="rounded-2xl border border-line2 px-4 py-2.5 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setIssueOrder(null)} className="btn-ghost">Cancel</button>
              <button type="submit" disabled={submitting} className="btn">
                {submitting ? 'Sending…' : 'Send to support'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
