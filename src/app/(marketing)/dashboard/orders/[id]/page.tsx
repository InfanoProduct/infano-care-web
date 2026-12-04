"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  BookOpen,
  Download,
  Loader2,
  Package,
  Sparkles,
  X,
} from "lucide-react";
import { ParentSpaceService } from "@/services/parent-space.service";
import {
  useParentOrdersSummary,
  parentOrdersSummaryQueryKey,
} from "@/hooks/use-parent-space-data";
import { useAuthStore } from "@/store/auth-store";
import { InvoiceModal } from "@/components/common/InvoiceModal";
import { OrderSupportModal } from "@/components/support/OrderSupportModal";
import {
  normalizeParentOrders,
  type RawShopOrder,
} from "@/features/parent/lib/orders-utils";
import { toast } from "react-hot-toast";

const PROBLEMS = [
  "The item arrived damaged",
  "I got the wrong item",
  "It says delivered but I didn't get it",
  "Something else",
];

function mapOrderStatusToStage(
  status?: string | null
): "placed" | "packed" | "shipped" | "out" | "delivered" | "issue" {
  switch ((status || "").toUpperCase()) {
    case "PLACED":
      return "placed";
    case "PROCESSING":
      return "packed";
    case "SHIPPED":
      return "shipped";
    case "OUT_FOR_DELIVERY":
      return "out";
    case "DELIVERED":
      return "delivered";
    case "ON_HOLD":
    case "CANCELLED":
      return "issue";
    default:
      return "placed";
  }
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const {
    data: ordersSummary,
    isPending: loading,
    isError,
    refetch,
  } = useParentOrdersSummary(user?.id);

  const learnerName = ordersSummary?.learners?.[0]?.name || "your daughter";
  const unifiedOrders = normalizeParentOrders(ordersSummary, learnerName);
  const unifiedOrder = unifiedOrders.find((item) => item.id === id) || null;

  // Invoice modal
  const [activeInvoice, setActiveInvoice] = useState<{
    type: "PROGRAM" | "BOOK";
    data: unknown;
  } | null>(null);

  // Report modal
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(PROBLEMS[0]);
  const [problemNotes, setProblemNotes] = useState("");
  const [sendingReport, setSendingReport] = useState(false);
  const [reportTicket, setReportTicket] = useState<string | null>(null);

  // Edit address modal (allowed before shipping)
  const [editAddressOpen, setEditAddressOpen] = useState(false);
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPin, setAddrPin] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);

  const handleSendReport = async () => {
    if (!unifiedOrder) return;
    setSendingReport(true);
    try {
      const res = (await ParentSpaceService.reportOrderIssue(unifiedOrder.id, {
        issueType: selectedProblem,
        notes: problemNotes,
      })) as { referenceCode?: string };
      setReportTicket(res.referenceCode || "TK-NEW");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send report.");
    } finally {
      setSendingReport(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unifiedOrder || unifiedOrder.source !== "SHOP") return;
    setSavingAddr(true);
    try {
      const updated = (await ParentSpaceService.updateOrderAddress(unifiedOrder.id, {
        shippingAddress: addrLine,
        city: addrCity,
        pincode: addrPin,
      })) as { order?: Record<string, unknown> } & Record<string, unknown>;
      const orderUpdate = updated?.order || updated || {};
      queryClient.setQueryData(
        parentOrdersSummaryQueryKey(user?.id),
        (current: { orders?: Array<Record<string, unknown>> } | undefined) =>
          current
            ? {
                ...current,
                orders: (current.orders || []).map((item) =>
                  item.id === unifiedOrder.id ? { ...item, ...orderUpdate } : item
                ),
              }
            : current
      );
      setEditAddressOpen(false);
      toast.success("Delivery address updated!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not update address.");
    } finally {
      setSavingAddr(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF8F6] flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#C2456A]" />
      </div>
    );
  }

  if (isError && !ordersSummary) {
    return (
      <div className="min-h-screen bg-[#FBF8F6] flex flex-col items-center justify-center gap-3 p-6 text-[#3D2C4A]">
        <p className="font-bold text-lg">Could not load order details.</p>
        <button
          type="button"
          className="font-bold text-[#A8365A] underline"
          onClick={() => {
            void refetch();
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!unifiedOrder) {
    return (
      <div className="min-h-screen bg-[#FBF8F6] flex flex-col items-center justify-center gap-3 p-6 text-[#3D2C4A]">
        <p className="font-bold text-lg">Order not found</p>
        <Link
          href="/dashboard/orders"
          className="min-h-[44px] px-5 rounded-lg bg-[#3D2C4A] text-white font-bold text-sm inline-flex items-center no-underline"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  const st = mapOrderStatusToStage(unifiedOrder.orderStatus);
  const stageOrder = ["placed", "packed", "shipped", "out", "delivered"];
  const at = st === "issue" ? 3 : stageOrder.indexOf(st);
  const canEditAddress = unifiedOrder.hasPhysical && unifiedOrder.source === "SHOP" && at < 2;

  const STATUS_META: Record<
    string,
    { kicker: string; title: string; line: string; bg: string; ink: string }
  > = {
    placed: {
      kicker: "ORDER PLACED",
      title: "We've got your order",
      line: "We pack orders within 1 working day.",
      bg: "#FDEFF0",
      ink: "#A8365A",
    },
    packed: {
      kicker: "PACKED",
      title: "Wrapped and ready to go",
      line: "Your parcel is packed and waiting for the courier.",
      bg: "#FFF4C7",
      ink: "#7A5A0C",
    },
    shipped: {
      kicker: "ON THE WAY",
      title: "Your parcel is on its way!",
      line: "We'll message you on WhatsApp when it's out for delivery.",
      bg: "#D8ECF8",
      ink: "#2F6494",
    },
    out: {
      kicker: "OUT FOR DELIVERY",
      title: "Arriving today",
      line: "The courier will call before delivering. Please keep your phone nearby.",
      bg: "#D4EFE4",
      ink: "#24735A",
    },
    delivered: {
      kicker: "DELIVERED",
      title: "Your order has arrived!",
      line: "Delivered safely. Enjoy learning together!",
      bg: "#D4EFE4",
      ink: "#24735A",
    },
    issue: {
      kicker: "DELIVERY UPDATE",
      title: "Action needed on your delivery",
      line: "Our team or courier will reach out shortly.",
      bg: "#FFE3CC",
      ink: "#9A4A16",
    },
  };

  const hero = STATUS_META[st];
  const createdStr = unifiedOrder.createdAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const timelineSteps = [
    { name: "Order placed", when: createdStr },
    { name: "Packed", when: at >= 1 ? "Prepared at warehouse" : "Usually within 1 day" },
    {
      name: "Shipped",
      when: at >= 2 ? (unifiedOrder.awbNumber ? `AWB ${unifiedOrder.awbNumber}` : "In transit") : "",
    },
    { name: "Out for delivery", when: at >= 3 ? "Courier on the way" : "" },
    { name: "Delivered", when: st === "delivered" ? "Completed" : "" },
  ];

  const rawOrder = unifiedOrder.raw;
  const shopOrder =
    unifiedOrder.source === "SHOP" ? (rawOrder as RawShopOrder) : null;

  return (
    <div className="min-h-screen bg-[#FBF8F6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      {/* Header */}
      <header className="bg-white border-b border-[#EDE2E9] sticky top-0 z-20">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/orders"
              aria-label="Back to orders"
              className="w-10 h-10 rounded-lg border border-[#EDE2E9] hover:border-[#3D2C4A] grid place-items-center text-[#3D2C4A] shrink-0"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <span className="font-bold text-base sm:text-lg text-[#3D2C4A] block leading-tight">
                {unifiedOrder.hasPhysical ? "Track your order" : "Order details"}
              </span>
              <span className="text-xs font-semibold text-[#6E5B7A]">
                {unifiedOrder.orderCode} · {unifiedOrder.invoiceId} · {createdStr}
              </span>
            </div>
          </div>

          {unifiedOrder.canDownloadInvoice && (
            <button
              type="button"
              onClick={() =>
                setActiveInvoice({
                  type: unifiedOrder.invoiceType,
                  data: rawOrder,
                })
              }
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-lg border border-[#3D2C4A] bg-white hover:bg-[#FFFAF6] text-[#3D2C4A] font-bold text-xs cursor-pointer transition-colors"
            >
              <Download size={14} />
              <span>Invoice (PDF)</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-[1080px] mx-auto px-4 sm:px-5 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          {/* Status Hero Banner */}
          {unifiedOrder.hasPhysical ? (
            <div
              style={{ backgroundColor: hero.bg }}
              className="rounded-xl border border-[#EDE2E9] p-5 sm:p-6 flex gap-4 items-center"
            >
              <div className="w-14 h-14 rounded-lg bg-white/90 grid place-items-center shrink-0">
                <Package size={28} style={{ color: hero.ink }} />
              </div>
              <div>
                <div
                  style={{ color: hero.ink }}
                  className="text-xs font-extrabold tracking-wider uppercase"
                >
                  {hero.kicker}
                </div>
                <h1 className="m-0 mt-0.5 font-['Baloo_2',sans-serif] text-2xl sm:text-3xl font-bold text-[#3D2C4A] leading-tight">
                  {hero.title}
                </h1>
                <p className="m-0 mt-1 text-sm sm:text-base text-[#4A3A57]">{hero.line}</p>
              </div>
            </div>
          ) : !unifiedOrder.isPaid ? (
            <div className="rounded-xl bg-[#FFF4C7] border border-[#F0DC8A] p-5 sm:p-6 flex gap-4 items-center">
              <div className="w-14 h-14 rounded-lg bg-white grid place-items-center shrink-0">
                <Sparkles size={28} className="text-[#9A4A16]" />
              </div>
              <div>
                <div className="text-xs font-extrabold tracking-wider uppercase text-[#9A4A16]">
                  PAYMENT PENDING
                </div>
                <h1 className="m-0 mt-0.5 font-['Baloo_2',sans-serif] text-2xl sm:text-3xl font-bold text-[#3D2C4A] leading-tight">
                  Payment not completed yet
                </h1>
                <p className="m-0 mt-1 text-sm sm:text-base text-[#544010]">
                  This order was started but payment has not been confirmed. Digital access unlocks automatically once payment succeeds.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#F6F0FC] border border-[#E3D3EE] p-5 sm:p-6 flex gap-4 items-center">
              <div className="w-14 h-14 rounded-lg bg-white grid place-items-center shrink-0">
                {unifiedOrder.hasEbook && !unifiedOrder.hasCourse ? (
                  <BookOpen size={28} className="text-[#674B9B]" />
                ) : (
                  <Sparkles size={28} className="text-[#674B9B]" />
                )}
              </div>
              <div>
                <div className="text-xs font-extrabold tracking-wider uppercase text-[#674B9B]">
                  DIGITAL ACCESS UNLOCKED
                </div>
                <h1 className="m-0 mt-0.5 font-['Baloo_2',sans-serif] text-2xl sm:text-3xl font-bold text-[#3D2C4A] leading-tight">
                  Ready in {learnerName}&apos;s space
                </h1>
                <p className="m-0 mt-1 text-sm sm:text-base text-[#4A3A57]">
                  Your digital purchase is active and accessible anytime with no shipping needed.
                </p>
              </div>
            </div>
          )}

          {/* Digital Access Card (for Digital-only OR Hybrid orders) */}
          {unifiedOrder.hasDigital && (
            <div className="bg-white border border-[#EDE2E9] rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 text-base font-bold text-[#3D2C4A]">Digital access</h2>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-[11px] font-extrabold ${
                    unifiedOrder.isPaid
                      ? "bg-[#EAF7F1] text-[#24735A]"
                      : "bg-[#FFF4C7] text-[#9A4A16]"
                  }`}
                >
                  {unifiedOrder.isPaid ? "ACTIVE" : "PENDING PAYMENT"}
                </span>
              </div>
              <p className="m-0 text-sm text-[#5E4B6B]">
                {unifiedOrder.isPaid
                  ? `${unifiedOrder.accessText}. Sign in on any phone, tablet, or laptop to continue learning.`
                  : "Access is locked until payment is completed."}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {unifiedOrder.isPaid ? (
                  <>
                    {unifiedOrder.hasCourse && (
                      <Link
                        href="/dashboard/courses"
                        className="min-h-[42px] px-4 rounded-lg bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-sm inline-flex items-center no-underline transition-colors"
                      >
                        Open Course →
                      </Link>
                    )}
                    {unifiedOrder.hasEbook && (
                      <Link
                        href="/dashboard/reading-space"
                        className="min-h-[42px] px-4 rounded-lg bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-sm inline-flex items-center no-underline transition-colors"
                      >
                        Open Reading Space →
                      </Link>
                    )}
                    {!unifiedOrder.hasCourse && !unifiedOrder.hasEbook && (
                      <Link
                        href="/dashboard"
                        className="min-h-[42px] px-4 rounded-lg bg-[#674B9B] hover:bg-[#5A4089] text-white font-bold text-sm inline-flex items-center no-underline transition-colors"
                      >
                        Go to Dashboard →
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    href="/all-products"
                    className="min-h-[42px] px-4 rounded-lg bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm inline-flex items-center no-underline transition-colors"
                  >
                    Complete Purchase →
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* 5-step Vertical Courier Timeline (Physical & Hybrid orders only) */}
          {unifiedOrder.hasPhysical && (
            <ol className="list-none m-0 p-5 bg-white border border-[#EDE2E9] rounded-xl flex flex-col">
              {timelineSteps.map((step, k) => {
                const done = k < at || (k === at && st === "delivered");
                const cur = k === at && st !== "delivered";
                return (
                  <li key={step.name} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold shrink-0 ${
                          done
                            ? "bg-[#2F7F62] text-white"
                            : cur
                            ? st === "issue"
                              ? "bg-[#F0AF7E] text-white"
                              : "bg-[#C2456A] text-white"
                            : "bg-[#F6F1F4] text-[#8A7896]"
                        }`}
                      >
                        {done ? "✓" : k + 1}
                      </span>
                      {k < timelineSteps.length - 1 && (
                        <span
                          className={`flex-1 w-[3px] min-h-[24px] ${
                            done ? "bg-[#2F7F62]" : "bg-[#F1E4E8]"
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <div
                        className={`font-bold text-sm sm:text-base ${
                          k > at ? "text-[#8A7896]" : "text-[#3D2C4A]"
                        }`}
                      >
                        {step.name}
                      </div>
                      {step.when && <div className="text-xs text-[#6E5B7A]">{step.when}</div>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Items Ordered Card */}
          <div className="bg-white border border-[#EDE2E9] rounded-xl p-5 flex flex-col gap-3">
            <h2 className="m-0 text-base font-bold text-[#3D2C4A]">Items in this order</h2>
            <div className="flex flex-col gap-3">
              {unifiedOrder.items.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="flex items-center justify-between gap-3 pt-2 first:pt-0 border-t first:border-t-0 border-[#F1E4E8]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-12 h-12 rounded-lg object-cover border border-[#EDE2E9] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-[#F6F0FC] border border-[#EDE2E9] grid place-items-center shrink-0">
                        <Sparkles size={18} className="text-[#674B9B]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <strong className="block text-sm font-bold text-[#3D2C4A]">
                        {item.title}
                      </strong>
                      <span className="text-xs text-[#6E5B7A]">
                        {item.format === "DIGITAL" || item.type === "COURSE" || item.type === "EBOOK"
                          ? "Digital"
                          : "Print"}{" "}
                        · <span className="font-mono">{item.productCode}</span> · Qty {item.quantity}
                      </span>
                    </div>
                  </div>
                  {item.lineTotal > 0 && (
                    <span className="text-sm font-bold text-[#3D2C4A] shrink-0">
                      {unifiedOrder.currencySymbol}
                      {item.lineTotal.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Payment / Delivery Details & Support */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          {/* Payment Summary */}
          <div className="bg-white border border-[#EDE2E9] rounded-xl p-5 flex flex-col gap-3">
            <h2 className="m-0 text-base font-bold text-[#3D2C4A]">Payment summary</h2>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-[#6E5B7A]">Order ID</dt>
              <dd className="m-0 font-mono font-bold text-[#3D2C4A] text-right">
                {unifiedOrder.orderCode}
              </dd>
              <dt className="text-[#6E5B7A]">Invoice ID</dt>
              <dd className="m-0 font-mono font-bold text-[#3D2C4A] text-right">
                {unifiedOrder.invoiceId}
              </dd>
              <dt className="text-[#6E5B7A]">Status</dt>
              <dd className="m-0 font-bold text-[#3D2C4A] text-right">{unifiedOrder.statusLabel}</dd>
              <dt className="text-[#6E5B7A]">Method</dt>
              <dd className="m-0 font-semibold text-[#3D2C4A] text-right">{unifiedOrder.paymentMethod}</dd>
              <dt className="text-[#6E5B7A]">Subtotal</dt>
              <dd className="m-0 font-semibold text-[#3D2C4A] text-right">
                {unifiedOrder.currencySymbol}
                {unifiedOrder.subtotal.toLocaleString("en-IN")}
              </dd>
              {unifiedOrder.discountAmount > 0 && (
                <>
                  <dt className="text-[#2F7F62]">Discount</dt>
                  <dd className="m-0 font-semibold text-[#2F7F62] text-right">
                    -{unifiedOrder.currencySymbol}
                    {unifiedOrder.discountAmount.toLocaleString("en-IN")}
                  </dd>
                </>
              )}
              {unifiedOrder.hasPhysical && (
                <>
                  <dt className="text-[#6E5B7A]">Shipping</dt>
                  <dd className="m-0 font-semibold text-[#2F7F62] text-right">
                    {unifiedOrder.shippingCharge > 0
                      ? `${unifiedOrder.currencySymbol}${unifiedOrder.shippingCharge.toLocaleString("en-IN")}`
                      : "Free"}
                  </dd>
                </>
              )}
              {unifiedOrder.codCharge > 0 && (
                <>
                  <dt className="text-[#6E5B7A]">COD fee</dt>
                  <dd className="m-0 font-semibold text-[#3D2C4A] text-right">
                    {unifiedOrder.currencySymbol}
                    {unifiedOrder.codCharge.toLocaleString("en-IN")}
                  </dd>
                </>
              )}
            </dl>
            <div className="border-t border-[#F1E4E8] pt-3 flex items-baseline justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#6E5B7A]">
                {unifiedOrder.isCodPending
                  ? "Pay on delivery"
                  : unifiedOrder.isPaid
                  ? "Total paid"
                  : "Amount due"}
              </span>
              <strong className="text-2xl font-extrabold text-[#3D2C4A]">
                {unifiedOrder.currencySymbol}
                {unifiedOrder.amount.toLocaleString("en-IN")}
              </strong>
            </div>
          </div>

          {/* Delivery Details (Physical & Hybrid orders only) */}
          {unifiedOrder.hasPhysical && (
            <div className="bg-white border border-[#EDE2E9] rounded-xl p-5 flex flex-col gap-3">
              <h2 className="m-0 text-base font-bold text-[#3D2C4A]">Delivery details</h2>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-[#6E5B7A]">AWB</dt>
                <dd className="m-0 font-semibold text-[#3D2C4A]">
                  {unifiedOrder.awbNumber || "Assigned on dispatch"}
                </dd>
                <dt className="text-[#6E5B7A]">Deliver to</dt>
                <dd className="m-0 font-semibold text-[#3D2C4A]">
                  {[
                    shopOrder?.guestName,
                    unifiedOrder.shippingAddress,
                    unifiedOrder.city,
                    unifiedOrder.pincode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </dd>
                {shopOrder?.guestPhone && (
                  <>
                    <dt className="text-[#6E5B7A]">Phone</dt>
                    <dd className="m-0 font-semibold text-[#3D2C4A]">{shopOrder.guestPhone}</dd>
                  </>
                )}
              </dl>

              {canEditAddress ? (
                <div className="flex flex-col gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAddrLine(unifiedOrder.shippingAddress || "");
                      setAddrCity(unifiedOrder.city || "");
                      setAddrPin(unifiedOrder.pincode || "");
                      setEditAddressOpen(true);
                    }}
                    className="self-start min-h-[40px] px-4 rounded-lg border border-[#3D2C4A] bg-white hover:bg-[#FFFAF6] text-[#3D2C4A] font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    Change address
                  </button>
                  <span className="text-xs text-[#6E5B7A]">
                    You can change the address until the parcel ships.
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#6E5B7A]">
                  The parcel has left our warehouse, so the address can&apos;t change now.
                </span>
              )}
            </div>
          )}

          {/* Support / Help Card */}
          <div className="bg-white border border-[#EDE2E9] rounded-xl p-5 flex flex-col gap-2.5">
            <h2 className="m-0 text-base font-bold text-[#3D2C4A]">Need help?</h2>
            <button
              type="button"
              onClick={() => setSupportModalOpen(true)}
              className="min-h-[44px] rounded-lg bg-[#3D2C4A] hover:bg-[#2E2038] text-white font-bold text-sm cursor-pointer transition-colors"
            >
              Get help with this order
            </button>
            {unifiedOrder.hasPhysical && (
              <button
                type="button"
                onClick={() => {
                  setReportOpen(true);
                  setReportTicket(null);
                }}
                className="min-h-[44px] rounded-lg bg-[#C2456A] hover:bg-[#A8365A] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                Report a delivery problem
              </button>
            )}
            <Link href="/dashboard/help#tickets" className="text-sm font-semibold text-[#A8365A] hover:underline">
              View my support tickets →
            </Link>
            <a
              href="https://wa.me/919243019243"
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-[#24735A] hover:underline"
            >
              WhatsApp us
            </a>
          </div>
        </aside>
      </main>

      {/* Report Problem Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2C4A]/45 backdrop-blur-xs p-4 animate-in fade-in"
          onClick={() => setReportOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-xl p-6 flex flex-col gap-3.5 border border-[#EDE2E9]"
          >
            <div className="flex items-center justify-between">
              <h2 className="m-0 text-xl font-bold text-[#3D2C4A]">
                {reportTicket ? "Thanks, we're on it" : "What happened?"}
              </h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#FFFAF6] grid place-items-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {!reportTicket ? (
              <>
                <div className="flex flex-col gap-2">
                  {PROBLEMS.map((p) => {
                    const on = selectedProblem === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSelectedProblem(p)}
                        className={`text-left min-h-[46px] px-4 rounded-lg font-semibold text-sm cursor-pointer border transition-colors ${
                          on
                            ? "border-[#C2456A] bg-[#FDEFF0] text-[#3D2C4A]"
                            : "border-[#E9DDE6] bg-white text-[#3D2C4A]"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <textarea
                  rows={3}
                  value={problemNotes}
                  onChange={(e) => setProblemNotes(e.target.value)}
                  placeholder="Optional note or details..."
                  className="rounded-lg border border-[#E9DDE6] p-3 text-sm resize-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={sendingReport}
                    onClick={handleSendReport}
                    className="flex-1 min-h-[44px] rounded-lg bg-[#3D2C4A] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
                  >
                    {sendingReport ? "Sending..." : "Send"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="min-h-[44px] px-4 rounded-lg text-sm font-semibold text-[#3D2C4A] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="m-0 text-sm text-[#4A3A57]">
                  Reference <strong>{reportTicket}</strong>. For a damaged or wrong item, we send a free replacement. We&apos;ll update you on WhatsApp within 1 working day.
                </p>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="min-h-[44px] rounded-lg bg-[#3D2C4A] text-white font-bold text-sm cursor-pointer"
                >
                  Done
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Edit Address Modal */}
      {editAddressOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2C4A]/45 backdrop-blur-xs p-4"
          onClick={() => setEditAddressOpen(false)}
        >
          <form
            onSubmit={handleSaveAddress}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-xl p-6 flex flex-col gap-3.5 border border-[#EDE2E9]"
          >
            <h2 className="m-0 text-xl font-bold text-[#3D2C4A]">Update delivery address</h2>
            <label className="text-sm font-semibold flex flex-col gap-1">
              Street / Flat
              <input
                type="text"
                required
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                className="min-h-[44px] rounded-lg border border-[#E9DDE6] px-3"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold flex flex-col gap-1">
                City
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-[#E9DDE6] px-3"
                />
              </label>
              <label className="text-sm font-semibold flex flex-col gap-1">
                Pincode
                <input
                  type="text"
                  required
                  value={addrPin}
                  onChange={(e) => setAddrPin(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-[#E9DDE6] px-3"
                />
              </label>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={savingAddr}
                className="flex-1 min-h-[44px] rounded-lg bg-[#C2456A] text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {savingAddr ? "Saving..." : "Save address"}
              </button>
              <button
                type="button"
                onClick={() => setEditAddressOpen(false)}
                className="min-h-[44px] px-4 rounded-lg text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {supportModalOpen && (
        <OrderSupportModal
          order={unifiedOrder}
          onClose={() => setSupportModalOpen(false)}
        />
      )}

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
