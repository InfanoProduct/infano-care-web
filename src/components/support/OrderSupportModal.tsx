"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, HelpCircle, Loader2, X } from "lucide-react";
import { toast } from "react-hot-toast";
import type { UnifiedParentOrder } from "@/features/parent/lib/orders-utils";
import { SupportService } from "@/services/support.service";

const DIGITAL_OPTIONS = [
  { id: "ACCESS_NOT_UNLOCKED", label: "Paid, but course or eBook didn't unlock", urgent: true },
  { id: "VIDEO_PLAYBACK", label: "Video playback or locked chapter issue", urgent: false },
  { id: "EBOOK_ACCESS", label: "eBook reader or download issue", urgent: false },
  { id: "LOGIN_PROFILE", label: "Learner profile or OTP login issue", urgent: false },
  { id: "INVOICE_BILLING", label: "Invoice or billing question", urgent: false },
];

const PHYSICAL_OPTIONS = [
  { id: "DELIVERY_DELAY", label: "Parcel delayed or tracking not updating", urgent: false },
  { id: "DAMAGED_ITEM", label: "Book arrived damaged or defective", urgent: true },
  { id: "WRONG_ITEM", label: "Wrong or missing item in package", urgent: true },
  { id: "ADDRESS_CHANGE", label: "Update delivery address or phone", urgent: false },
  { id: "PAYMENT_ISSUE", label: "COD or payment issue", urgent: true },
];

interface OrderSupportModalProps {
  order: UnifiedParentOrder;
  onClose: () => void;
}

export function OrderSupportModal({ order, onClose }: OrderSupportModalProps) {
  const isDigital = !order.hasPhysical;
  const options = isDigital ? DIGITAL_OPTIONS : PHYSICAL_OPTIONS;
  const primaryItem = order.items[0];

  const [selectedCategory, setSelectedCategory] = useState(options[0].id);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<Awaited<ReturnType<typeof SupportService.createTicket>> | null>(null);

  const selectedOption = options.find((o) => o.id === selectedCategory) || options[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() || notes.trim().length < 5) {
      toast.error("Please share a short note so our team can help faster.");
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await SupportService.createTicket({
        source: isDigital ? "DIGITAL_PRODUCT" : "PHYSICAL_PRODUCT",
        productCategory: isDigital ? "DIGITAL" : "PHYSICAL",
        category: selectedOption.id,
        subject: `${order.orderCode} · ${selectedOption.label}`,
        description: notes.trim(),
        priority: selectedOption.urgent ? "URGENT" : "HIGH",
        orderId: order.id,
        orderCode: order.orderCode,
        invoiceId: order.invoiceId,
        productId: primaryItem?.productId,
        productCode: primaryItem?.productCode,
        productTitle: order.title,
        tags: [isDigital ? "digital" : "physical", selectedOption.id.toLowerCase()],
      });
      setCreatedTicket(ticket);
      toast.success(`Support ticket ${ticket.ticketCode} created.`);
    } catch (err: any) {
      toast.error(err?.message || "Could not submit support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3D2C4A]/45 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-2xl p-6 border border-[#EDE2E9] flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#674B9B]">
              <HelpCircle size={13} />
              {isDigital ? "Digital Product Support" : "Order & Delivery Support"}
            </span>
            <h2 className="m-0 mt-1 text-xl font-bold text-[#3D2C4A]">
              {createdTicket ? "We've got your request" : "How can we help?"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#FFFAF6] border border-[#EDE2E9] grid place-items-center cursor-pointer text-[#3D2C4A]"
          >
            <X size={16} />
          </button>
        </div>

        {/* Linked Order & Product Identifiers */}
        <div className="bg-[#FFFAF6] border border-[#EDE2E9] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E5B7A]">
          <span>
            Order: <strong className="font-mono text-[#3D2C4A]">{order.orderCode}</strong>
          </span>
          <span>
            Invoice: <strong className="font-mono text-[#3D2C4A]">{order.invoiceId}</strong>
          </span>
          {primaryItem?.productCode && (
            <span>
              Product: <strong className="font-mono text-[#3D2C4A]">{primaryItem.productCode}</strong>
            </span>
          )}
        </div>

        {createdTicket ? (
          <div className="flex flex-col gap-3">
            <div className="bg-[#EEF7F3] border border-[#D4EADF] rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 size={20} className="text-[#24735A] shrink-0 mt-0.5" />
              <div className="text-sm text-[#3D2C4A]">
                <p className="m-0 font-bold">
                  Ticket <span className="font-mono">{createdTicket.ticketCode}</span> is open
                  <span className="block break-all text-xs">Private tracking key <code>{createdTicket.statusKey}</code></span>
                </p>
                <p className="m-0 mt-1 text-xs text-[#4A3A57] leading-relaxed">
                  Our support team has all your order details attached and will reply shortly. You can track and reply anytime in Help Centre.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/help#tickets"
                onClick={onClose}
                className="flex-1 min-h-[44px] rounded-xl bg-[#3D2C4A] text-white font-bold text-sm grid place-items-center no-underline"
              >
                View My Tickets →
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl border border-[#EDE2E9] text-[#3D2C4A] font-semibold text-sm cursor-pointer bg-white"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-2">
              {options.map((opt) => {
                const active = selectedCategory === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedCategory(opt.id)}
                    className={`text-left min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-semibold border cursor-pointer transition-colors ${
                      active
                        ? "border-[#674B9B] bg-[#F6F0FC] text-[#3D2C4A]"
                        : "border-[#E9DDE6] bg-white text-[#4A3A57] hover:border-[#D3C4DF]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6E5B7A] mb-1">
                Tell us what happened
              </label>
              <textarea
                rows={3}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any details that will help us resolve this quickly..."
                className="w-full rounded-xl border border-[#E9DDE6] p-3 text-sm text-[#3D2C4A] resize-none focus:outline-none focus:border-[#674B9B]"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 min-h-[44px] rounded-xl bg-[#3D2C4A] hover:bg-[#2E2038] text-white font-bold text-sm cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 size={15} className="animate-spin" />}
                {submitting ? "Submitting..." : "Submit Support Ticket"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl border border-[#EDE2E9] text-sm font-semibold text-[#6E5B7A] cursor-pointer bg-white"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
