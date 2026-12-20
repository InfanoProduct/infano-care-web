'use client';

import Link from 'next/link';
import {
  ArrowRight,
  CreditCard,
  IndianRupee,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  PauseCircle,
  XCircle,
  Wallet,
  Info,
} from 'lucide-react';
import { useDashboardStats } from '../hooks/use-dashboard-data';

interface SalesAndPnlSectionProps {
  startDate?: string;
  endDate?: string;
}

const fmt = (n: number) =>
  `₹${Math.round(n || 0).toLocaleString('en-IN')}`;

const fmtExact = (n: number) =>
  `₹${(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function SalesAndPnlSection({ startDate, endDate }: SalesAndPnlSectionProps) {
  const { data, isLoading } = useDashboardStats(startDate, endDate);

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[2rem] h-80 animate-pulse" />
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-[2rem] h-80 animate-pulse" />
      </div>
    );
  }

  const orderSummary = data.orderSummary;
  const pnl = data.pnl;

  const totalPaymentRev =
    (orderSummary?.onlineRevenue || 0) + (orderSummary?.codRevenue || 0);
  const onlinePct =
    totalPaymentRev > 0
      ? Math.round(((orderSummary?.onlineRevenue || 0) / totalPaymentRev) * 100)
      : 0;
  const codPct = totalPaymentRev > 0 ? 100 - onlinePct : 0;

  const statusCards = [
    {
      label: 'Placed',
      count: orderSummary?.placed ?? 0,
      href: '/admin/orders?status=PLACED',
      icon: Clock,
      cls: 'bg-blue-50/70 border-blue-100 text-blue-700',
    },
    {
      label: 'Processing',
      count: orderSummary?.processing ?? 0,
      href: '/admin/orders?status=PROCESSING',
      icon: Package,
      cls: 'bg-indigo-50/70 border-indigo-100 text-indigo-700',
    },
    {
      label: 'On Hold',
      count: orderSummary?.onHold ?? 0,
      href: '/admin/orders?status=ON_HOLD',
      icon: PauseCircle,
      cls: 'bg-amber-50/70 border-amber-100 text-amber-700',
    },
    {
      label: 'Shipped',
      count: (orderSummary?.shipped ?? 0) + (orderSummary?.outForDelivery ?? 0),
      href: '/admin/orders?status=SHIPPED',
      icon: Truck,
      cls: 'bg-purple-50/70 border-purple-100 text-purple-700',
    },
    {
      label: 'Delivered',
      count: orderSummary?.delivered ?? 0,
      href: '/admin/orders?status=DELIVERED',
      icon: CheckCircle2,
      cls: 'bg-emerald-50/70 border-emerald-100 text-emerald-700',
    },
    {
      label: 'Cancelled',
      count: orderSummary?.cancelled ?? 0,
      href: '/admin/orders?status=CANCELLED',
      icon: XCircle,
      cls: 'bg-rose-50/70 border-rose-100 text-rose-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Order Pipeline & Payment Split */}
      <div className="lg:col-span-7 bg-white border border-[#E2E8F0] p-6 sm:p-8 rounded-[2rem] flex flex-col justify-between gap-6">
        <div>
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="text-lg font-black text-[#0F172A] tracking-tight">
                Orders &amp; Sales Pipeline
              </h3>
              <p className="text-xs font-bold text-[#64748B] mt-0.5">
                {orderSummary?.total ?? data.orders} orders in selected period
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-black text-[#4F46E5] flex items-center gap-1 hover:underline shrink-0"
            >
              <span>Manage Orders</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {statusCards.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className={`border rounded-2xl p-4 flex items-center justify-between gap-2 transition-all hover:shadow-sm hover:-translate-y-0.5 ${s.cls}`}
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">
                    {s.label}
                  </p>
                  <p className="text-2xl font-black mt-0.5">{s.count}</p>
                </div>
                <s.icon size={20} className="opacity-70 shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Online vs COD Split */}
        <div className="pt-5 border-t border-[#F1F5F9] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#475569]">
              Payment Method Breakdown
            </h4>
            <span className="text-xs font-bold text-[#64748B]">
              Store Net Sales: <strong className="text-[#0F172A]">{fmt(pnl?.storeNetSales ?? data.bookRevenue)}</strong>
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden flex">
            {onlinePct > 0 && (
              <div
                style={{ width: `${onlinePct}%` }}
                className="bg-emerald-500 h-full transition-all duration-500"
                title={`Online: ${onlinePct}%`}
              />
            )}
            {codPct > 0 && (
              <div
                style={{ width: `${codPct}%` }}
                className="bg-amber-400 h-full transition-all duration-500"
                title={`COD: ${codPct}%`}
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 flex items-center justify-center border border-emerald-100">
                  <CreditCard size={16} />
                </div>
                <div>
                  <p className="text-[11px] font-black text-[#0F172A]">Online / Prepaid</p>
                  <p className="text-[10px] font-bold text-[#64748B]">
                    {orderSummary?.onlineCount ?? 0} orders · {onlinePct}%
                  </p>
                </div>
              </div>
              <span className="text-sm font-black text-emerald-700">
                {fmt(orderSummary?.onlineRevenue ?? 0)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white text-amber-600 flex items-center justify-center border border-amber-100">
                  <Wallet size={16} />
                </div>
                <div>
                  <p className="text-[11px] font-black text-[#0F172A]">Cash on Delivery</p>
                  <p className="text-[10px] font-bold text-[#64748B]">
                    {orderSummary?.codCount ?? 0} orders · {codPct}%
                  </p>
                </div>
              </div>
              <span className="text-sm font-black text-amber-700">
                {fmt(orderSummary?.codRevenue ?? 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Profit & Loss Summary */}
      <div className="lg:col-span-5 bg-white border border-[#E2E8F0] p-6 sm:p-8 rounded-[2rem] flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-lg font-black text-[#0F172A] tracking-tight flex items-center gap-2">
                <IndianRupee size={18} className="text-emerald-600" />
                <span>Profit &amp; Loss Summary</span>
              </h3>
              <p className="text-xs font-bold text-[#64748B] mt-0.5">
                Revenue, deductions &amp; net realization
              </p>
            </div>
            <Link
              href="/admin/orders?tab=transactions"
              className="text-xs font-black text-[#4F46E5] hover:underline shrink-0"
            >
              Ledger
            </Link>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-bold text-[#475569]">Store Gross Subtotal</span>
              <span className="font-black text-[#0F172A]">{fmtExact(pnl?.grossSubtotal ?? 0)}</span>
            </div>

            {(pnl?.expertRevenue ?? 0) > 0 && (
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="font-bold text-[#475569]">Expert Consultations</span>
                <span className="font-black text-[#0F172A]">
                  {fmtExact(pnl?.expertRevenue ?? 0)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-bold text-[#475569]">Plus: Shipping Collected</span>
              <span className="font-black text-emerald-700">+{fmtExact(pnl?.shippingCollected ?? 0)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-bold text-[#475569]">Plus: GST Collected</span>
              <span className="font-black text-slate-700">+{fmtExact(pnl?.gstCollected ?? 0)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-bold text-rose-600">Less: Discounts Given</span>
              <span className="font-black text-rose-600">-{fmtExact(pnl?.discountsGiven ?? 0)}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="font-bold text-rose-600">
                Less: Refund Requests ({pnl?.refundRequestsCount ?? 0})
              </span>
              <span className="font-black text-rose-600">-{fmtExact(pnl?.refundRequestsAmount ?? 0)}</span>
            </div>

            <div className="flex items-center justify-between py-2 text-[11px] text-[#64748B]">
              <span className="font-bold">
                Cancelled Orders Excluded ({pnl?.cancelledCount ?? 0})
              </span>
              <span className="font-bold">{fmt(pnl?.cancelledValue ?? 0)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Net Revenue (Before COGS)
              </p>
              <p className="text-2xl font-black mt-0.5">
                {fmt(pnl?.netRevenueBeforeCogs ?? data.totalRevenue)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Ex-GST Net
              </p>
              <p className="text-base font-black text-emerald-300 mt-0.5">
                {fmt(pnl?.netExTaxRevenue ?? data.totalRevenue)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-[10px] font-bold text-[#64748B] leading-relaxed">
            <Info size={13} className="shrink-0 mt-0.5 text-slate-400" />
            <span>
              Product cost (COGS) &amp; operating expenses aren&apos;t stored in the DB yet, so this reflects net revenue after discounts and refund requests.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
