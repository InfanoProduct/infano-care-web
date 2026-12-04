"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Download,
  Gift,
  Package,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { ParentSpaceSubHeader } from "@/components/parent/ParentSpaceSubHeader";
import { useAuthStore } from "@/store/auth-store";
import { useParentOrdersSummary } from "@/hooks/use-parent-space-data";
import { InvoiceModal } from "@/components/common/InvoiceModal";
import {
  normalizeParentOrders,
  type UnifiedParentOrder,
} from "@/features/parent/lib/orders-utils";

function getBookStepIndex(status?: string | null): number {
  switch ((status || "").toUpperCase()) {
    case "PLACED":
      return 0;
    case "PROCESSING":
      return 1;
    case "SHIPPED":
      return 2;
    case "DELIVERED":
      return 3;
    default:
      return 0;
  }
}

function OrdersLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start" aria-hidden="true">
      <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-5">
        {[0, 1].map((item) => (
          <section key={item} className="overflow-hidden rounded-xl border border-[#EDE2E9] bg-white">
            <div className="flex items-center gap-4 bg-[#F6F0FC] p-5">
              <div className="h-12 w-12 shrink-0 rounded-lg bg-white/70 animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 rounded bg-[#E3D3EE] animate-pulse" />
                <div className="h-5 w-2/3 rounded bg-[#E3D3EE] animate-pulse" />
              </div>
              <div className="h-8 w-20 rounded bg-[#E3D3EE] animate-pulse" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5">
              {[0, 1, 2].map((detail) => (
                <div key={detail} className="space-y-2">
                  <div className="h-3 w-16 rounded bg-[#F1E4E8] animate-pulse" />
                  <div className="h-4 w-28 rounded bg-[#F1E4E8] animate-pulse" />
                </div>
              ))}
            </div>
            <div className="mx-5 mb-5 h-10 w-40 rounded-lg bg-[#F1E4E8] animate-pulse" />
          </section>
        ))}
      </div>
      <aside className="lg:col-span-5 xl:col-span-4 rounded-xl border border-[#EDE2E9] bg-white p-5">
        <div className="h-5 w-52 rounded bg-[#F1E4E8] animate-pulse" />
        <div className="mt-5 h-4 w-full rounded bg-[#F1E4E8] animate-pulse" />
        <div className="mt-3 h-3 w-4/5 rounded bg-[#F1E4E8] animate-pulse" />
        <div className="mt-6 h-10 w-full rounded-lg bg-[#F1E4E8] animate-pulse" />
      </aside>
      <div role="status" className="sr-only">Loading orders and billing</div>
    </div>
  );
}

function getCategoryHeaderStyle(category: UnifiedParentOrder["category"]) {
  if (category === "DIGITAL") {
    return {
      headerBg: "bg-[#F6F0FC]",
      kickerColor: "text-[#674B9B]",
      badgeLabel: "DIGITAL ACCESS",
      badgeBg: "bg-[#EFE4FB] text-[#4F3680]",
    };
  }
  if (category === "HYBRID") {
    return {
      headerBg: "bg-[#FFF4C7]/65",
      kickerColor: "text-[#7A5A10]",
      badgeLabel: "PRINT + DIGITAL",
      badgeBg: "bg-[#FFF4C7] text-[#7A5A10]",
    };
  }
  return {
    headerBg: "bg-[#EAF7F1]",
    kickerColor: "text-[#24735A]",
    badgeLabel: "PHYSICAL PARCEL",
    badgeBg: "bg-[#D4EFE4] text-[#24735A]",
  };
}

export default function ParentOrdersPage() {
  const { user } = useAuthStore();
  const {
    data: ordersSummary,
    isPending: loading,
    isError,
    refetch,
  } = useParentOrdersSummary(user?.id);
  const learnerName = ordersSummary?.learners?.[0]?.name || "your daughter";

  // Invoice modal
  const [activeInvoice, setActiveInvoice] = useState<{
    type: "PROGRAM" | "BOOK";
    data: UnifiedParentOrder["raw"];
  } | null>(null);

  const unifiedOrders = normalizeParentOrders(ordersSummary, learnerName);

  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      <ParentSpaceSubHeader />

      <main className="max-w-[1080px] mx-auto px-4 sm:px-5 py-7 sm:py-9 flex flex-col gap-6">
        <div>
          <h1 className="m-0 font-extrabold text-2xl sm:text-4xl tracking-tight text-[#3D2C4A]">
            Orders &amp; billing
          </h1>
          <p className="mt-1 mb-0 text-sm sm:text-base font-medium text-[#5E4B6B]">
            Receipts, digital access, delivery and refunds, all in one place.
          </p>
        </div>

        {loading ? (
          <OrdersLoadingSkeleton />
        ) : isError && !ordersSummary ? (
          <div className="rounded-xl border border-[#EDE2E9] bg-white p-8 text-center">
            <h2 className="m-0 text-xl font-bold text-[#3D2C4A]">We couldn’t load your orders</h2>
            <p className="mt-2 text-sm text-[#5E4B6B]">Please try again in a moment.</p>
            <button
              type="button"
              onClick={() => { void refetch(); }}
              className="mt-5 min-h-11 rounded-lg bg-[#C2456A] px-5 font-bold text-white hover:bg-[#A8365A]"
            >
              Try again
            </button>
          </div>
        ) : unifiedOrders.length === 0 ? (
          <div className="bg-white border border-[#EDE2E9] rounded-xl p-10 text-center flex flex-col items-center gap-3">
            <ShoppingBag size={42} className="text-[#C9B9C9]" />
            <h2 className="m-0 font-bold text-xl text-[#3D2C4A]">No orders yet</h2>
            <p className="m-0 text-sm text-[#5E4B6B] max-w-md">
              When you purchase the HerNext course, an interactive eBook, or a print book, your receipts and tracking will appear here.
            </p>
            <Link
              href="/all-products"
              className="mt-2 min-h-[44px] px-6 rounded-lg bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm inline-flex items-center no-underline"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {unifiedOrders.map((ord) => {
                const bookStep = getBookStepIndex(ord.orderStatus);
                const catStyle = getCategoryHeaderStyle(ord.category);
                const thumbUrl = ord.items[0]?.imageUrl;

                return (
                  <section
                    key={ord.id}
                    className="bg-white border border-[#EDE2E9] rounded-xl overflow-hidden"
                  >
                    {/* Category-Aware Card Header */}
                    <div className={`${catStyle.headerBg} px-5 py-4 flex flex-wrap items-center gap-3.5 border-b border-[#EDE2E9]/70`}>
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={ord.title}
                          className="w-11 h-11 rounded-lg object-cover border border-white shrink-0 bg-white"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-white border border-[#EDE2E9] grid place-items-center shrink-0 text-[#3D2C4A]">
                          {ord.category === "DIGITAL" ? (
                            ord.hasEbook && !ord.hasCourse ? (
                              <BookOpen size={20} className="text-[#674B9B]" />
                            ) : (
                              <Sparkles size={20} className="text-[#674B9B]" />
                            )
                          ) : (
                            <Package size={20} className="text-[#24735A]" />
                          )}
                        </div>
                      )}

                      <div className="flex-1 min-w-[180px]">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold tracking-wider uppercase">
                          <span className={catStyle.kickerColor}>{ord.orderCode}</span>
                          <span className="text-[#B8A9C2]">·</span>
                          <span className={catStyle.kickerColor}>{catStyle.badgeLabel}</span>
                          <span className="text-[#B8A9C2]">·</span>
                          <span className="font-mono text-[#6E5B7A]">{ord.invoiceId}</span>
                        </div>
                        <h2 className="m-0 mt-0.5 text-[17px] sm:text-lg font-extrabold text-[#3D2C4A] leading-snug">
                          {ord.title}
                        </h2>
                      </div>

                      <div className="text-right flex flex-col items-end gap-0.5">
                        <div className="text-xl font-extrabold text-[#3D2C4A] leading-none">
                          {ord.currencySymbol}
                          {ord.amount.toLocaleString("en-IN")}
                        </div>
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                            ord.isCodPending
                              ? "bg-[#FFE3CC] text-[#9A4A16]"
                              : "bg-[#2F7F62] text-white"
                          }`}
                        >
                          {ord.statusLabel}
                        </span>
                      </div>
                    </div>

                    {/* Metadata Grid */}
                    <dl className="m-0 px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div>
                        <dt className="text-xs font-medium text-[#6E5B7A]">{ord.dateLabel}</dt>
                        <dd className="m-0 font-semibold text-[#3D2C4A]">
                          {ord.createdAt.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#6E5B7A]">{ord.paymentLabel}</dt>
                        <dd className="m-0 font-semibold text-[#3D2C4A]">{ord.paymentMethod}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-[#6E5B7A]">Access</dt>
                        <dd className="m-0 font-semibold text-[#3D2C4A]">{ord.accessText}</dd>
                      </div>
                    </dl>

                    {/* Clean Footer Action Bar */}
                    <div className="border-t border-[#F3E9EE] px-5 py-3 flex flex-wrap items-center justify-between gap-3 bg-[#FFFAF6]/40">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {ord.isPaid && ord.hasCourse && (
                          <Link
                            href="/dashboard/courses"
                            className="inline-flex items-center min-h-[36px] px-4 rounded-lg bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-xs sm:text-[13px] no-underline transition-colors"
                          >
                            Open Course →
                          </Link>
                        )}
                        {ord.isPaid && ord.hasEbook && (
                          <Link
                            href="/dashboard/reading-space"
                            className="inline-flex items-center min-h-[36px] px-4 rounded-lg bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-xs sm:text-[13px] no-underline transition-colors"
                          >
                            Open Reading Space →
                          </Link>
                        )}
                        {!ord.hasPhysical && (
                          <Link
                            href={`/dashboard/orders/${ord.id}`}
                            className="inline-flex items-center min-h-[36px] px-3 rounded-lg border border-[#E2D6DE] bg-white hover:border-[#3D2C4A] text-[#3D2C4A] font-bold text-xs sm:text-[13px] no-underline transition-colors"
                          >
                            View details
                          </Link>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs sm:text-[13px] font-bold">
                        {ord.canDownloadInvoice && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveInvoice({
                                type: ord.invoiceType,
                                data: ord.raw,
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-[#3D2C4A] hover:text-[#C2456A] bg-transparent border-none p-0 cursor-pointer transition-colors"
                          >
                            <Download size={14} />
                            <span>Invoice (PDF)</span>
                          </button>
                        )}
                        <Link
                          href="/dashboard/help"
                          className="text-[#6E5B7A] hover:text-[#A8365A] no-underline transition-colors"
                        >
                          Need help?
                        </Link>
                      </div>
                    </div>

                    {/* Physical Parcel Delivery Summary */}
                    {ord.hasPhysical && (
                      <div className="border-t border-[#F3E9EE] px-5 py-4 flex flex-col gap-3.5 bg-[#FFFAF6]/50">
                        <div className="flex flex-wrap justify-between gap-2 text-sm">
                          <strong className="font-bold text-[#3D2C4A]">Parcel delivery</strong>
                          <span className="font-semibold text-[#5E4B6B]">
                            Status: {ord.orderStatus || "Placed"}
                          </span>
                        </div>

                        <ol className="list-none m-0 p-0 grid grid-cols-4 gap-1 text-center text-xs font-semibold">
                          {["Ordered", "Packed", "Shipped", "Delivered"].map((label, stepIdx) => {
                            const done = stepIdx < bookStep || (stepIdx === 3 && bookStep === 3);
                            const current = stepIdx === bookStep && bookStep < 3;
                            return (
                              <li key={label} className="flex flex-col items-center gap-1.5">
                                <span
                                  className={`w-8 h-8 rounded-full grid place-items-center font-extrabold text-xs ${
                                    done
                                      ? "bg-[#2F7F62] text-white"
                                      : current
                                      ? "bg-[#FFE3CC] border-2 border-[#F0AF7E] text-[#3D2C4A]"
                                      : "bg-[#F6F1F4] text-[#8A7896]"
                                  }`}
                                >
                                  {done ? "✓" : stepIdx + 1}
                                </span>
                                <span className={stepIdx > bookStep ? "text-[#6E5B7A]" : "text-[#3D2C4A]"}>
                                  {label}
                                </span>
                              </li>
                            );
                          })}
                        </ol>

                        <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm font-semibold">
                          <span className="text-[#5E4B6B]">
                            {ord.addressText ? `Delivering to ${ord.addressText}` : ""}
                          </span>
                          <Link
                            href={`/dashboard/orders/${ord.id}`}
                            className="text-[#A8365A] hover:underline font-bold"
                          >
                            Track parcel →
                          </Link>
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}

            <div className="bg-white border border-[#EDE2E9] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#6E5B7A]">
              <div className="flex items-center gap-2">
                <Gift size={16} className="text-[#C2456A] shrink-0" />
                <span>
                  Want to gift Infano to a friend or niece?{" "}
                  <Link href="/all-products" className="text-[#A8365A] font-bold hover:underline">
                    Browse gifts →
                  </Link>
                </span>
              </div>
              <Link href="/dashboard/help#tickets" className="font-bold text-[#3D2C4A] hover:underline">
                Need help? View Support Tickets →
              </Link>
            </div>
          </div>
        )}
      </main>

      {activeInvoice && (
        <InvoiceModal
          isOpen={!!activeInvoice}
          onClose={() => setActiveInvoice(null)}
          type={activeInvoice.type}
          data={activeInvoice.data}
        />
      )}
    </div>
  );
}
