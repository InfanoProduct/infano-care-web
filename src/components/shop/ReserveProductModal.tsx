'use client';

import React, { useState } from 'react';
import { X, CheckCircle2, Sparkles } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

export interface ReserveProductTarget {
  id: string;
  title: string;
  subtitle?: string;
}

interface ReserveProductModalProps {
  target: ReserveProductTarget | null;
  onClose: () => void;
  onReserved: (productId: string) => void;
}

export function ReserveProductModal({
  target,
  onClose,
  onReserved,
}: ReserveProductModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!target) return null;

  const handleClose = () => {
    setError('');
    setSubmitted(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const digits = phone.replace(/\D/g, '');

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/enquiry/submit', {
        type: 'product_reservation',
        contactName: trimmedName,
        phone: `+91${digits.slice(-10)}`,
        details: `${target.title} (${target.id})`,
        goals: message.trim() || undefined,
      });
      setSubmitted(true);
      onReserved(target.id);
    } catch {
      setError('Could not save your reservation right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2E2240]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-[460px] rounded-[28px] border border-[#F1E4E8] bg-[#FFFAF6] p-6 sm:p-7 shadow-[0_28px_64px_rgba(46,34,64,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close reservation popup"
          className="absolute right-4 top-4 w-9 h-9 rounded-full bg-white border border-[#E9DDE6] grid place-items-center text-[#3D2C4A] hover:border-[#C2456A] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="flex flex-col items-center text-center py-4 gap-3">
            <div className="w-14 h-14 rounded-full bg-[#D4EFE4] grid place-items-center text-[#14523E]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3
              id="reserve-modal-title"
              className="m-0 font-['Fraunces',Georgia,serif] text-[24px] font-black text-[#3D2C4A]"
            >
              Reserved for you!
            </h3>
            <p className="m-0 text-[15px] text-[#4A3A57] leading-[1.55]">
              We&rsquo;ve saved your spot for <strong>{target.title}</strong>. We&rsquo;ll message
              you on WhatsApp as soon as it is ready to ship &mdash; no payment needed today.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 min-h-[48px] px-7 rounded-full bg-[#3D2C4A] text-white font-extrabold text-[15px] cursor-pointer hover:bg-[#2E2240] transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4C7] px-3 py-1 text-[11.5px] font-extrabold text-[#8A6410]">
                <Sparkles className="w-3.5 h-3.5" />
                Coming soon &middot; Zero-rupee pre-order
              </span>
              <h3
                id="reserve-modal-title"
                className="mt-2.5 m-0 font-['Fraunces',Georgia,serif] text-[24px] font-black leading-[1.15] text-[#3D2C4A]"
              >
                Reserve {target.title}
              </h3>
              <p className="mt-1.5 m-0 text-[13.5px] text-[#5E4B6B] leading-[1.5]">
                No payment now. Share your details and we&rsquo;ll notify you on WhatsApp the day it
                launches &mdash; pay online or Cash on Delivery then.
              </p>
            </div>

            <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3D2C4A]">
              Full Name *
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
                className="min-h-[46px] rounded-[12px] border-[1.5px] border-[#E9DDE6] bg-white px-3.5 text-[15px] font-medium text-[#3D2C4A] outline-none focus:border-[#C2456A]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3D2C4A]">
              Phone / WhatsApp Number *
              <div className="flex gap-2">
                <span className="min-h-[46px] px-3 rounded-[12px] bg-white border-[1.5px] border-[#E9DDE6] grid place-items-center font-bold text-[14px] text-[#3D2C4A]">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXX XXXXX"
                  className="flex-1 min-w-0 min-h-[46px] rounded-[12px] border-[1.5px] border-[#E9DDE6] bg-white px-3.5 text-[15px] font-medium text-[#3D2C4A] outline-none focus:border-[#C2456A]"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-[13px] font-extrabold text-[#3D2C4A]">
              Supporting Message (optional)
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your daughter’s age or any note for our team…"
                className="rounded-[12px] border-[1.5px] border-[#E9DDE6] bg-white p-3 text-[14px] font-medium text-[#3D2C4A] outline-none focus:border-[#C2456A] resize-none"
              />
            </label>

            {error && <p className="m-0 text-[13px] font-bold text-[#C2456A]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 min-h-[52px] rounded-full border-none bg-[#C2456A] hover:bg-[#a8365a] text-white font-extrabold text-[16px] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Reserving…' : 'Reserve my copy'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
