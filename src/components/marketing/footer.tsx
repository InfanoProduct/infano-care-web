'use client';

import Image from 'next/image';
import Link from 'next/link';

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com/infano.care',
    path: 'M4 4h16v16H4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 7h.1',
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/company/infanocare',
    path: 'M4 9h4v11H4zM6 4a2 2 0 1 0 0 .1M11 9h4v2c1-2 6-3 6 2v7h-4v-6c0-2-3-2-3 0v6h-3z',
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/channel/UCjJ06NX_nNaWoezl3-QeeLg',
    path: 'M3 7c0-2 1-3 3-3h12c2 0 3 1 3 3v10c0 2-1 3-3 3H6c-2 0-3-1-3-3zM10 9v6l5-3z',
  },
  {
    label: 'WhatsApp',
    href: 'https://wa.me/919243019243',
    path: 'M4 20l1.5-4A8 8 0 1 1 8 19zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1 0-2-1-2-2l1-1-1-2z',
  },
];

const INFANO_LINKS = [
  { label: 'About us', href: '/about' },
  { label: 'Our experts', href: '/experts' },
  { label: 'Safety & privacy promise', href: '/safety' },
  { label: 'For schools', href: '/schools' },
  { label: 'For parents', href: '/parents' },
];

const HELP_LINKS = [
  { label: 'Help centre', href: '/help' },
  { label: 'Contact us', href: '/contact' },
  { label: 'Report a concern', href: '/report' },
  { label: 'Grievance officer', href: '/report' },
];

const LEGAL_LINKS = [
  { label: 'Terms and conditions', href: '/legal#terms' },
  { label: 'Privacy policy', href: '/legal#privacy' },
  { label: 'Cancellations & refunds', href: '/legal#refund' },
  { label: 'Pricing policy', href: '/legal#pricing' },
  { label: 'Shipping policy', href: '/legal#shipping' },
];

export function MarketingFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#2E2240] pt-[56px] pb-[26px] text-[#EFE6F2]">
      {/* Top scalloped wave */}
      <svg
        aria-hidden="true"
        width="100%"
        height="40"
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-[1px] left-0"
      >
        <path
          d="M0 0h1440v10c-120 22-240 22-360 6S840-4 720 12 480 34 360 22 120 0 0 14z"
          fill="#FFFAF6"
        />
      </svg>

      <div className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-[26px] px-6">
        {/* Brand & Socials */}
        <div className="flex flex-col gap-2">
          <Link href="/" className="inline-flex items-center no-underline">
            <span className="relative inline-block h-[60px] w-[120px] shrink-0">
              <Image
                src="/logo/infano-logo-for-dark-bg.png"
                alt="Infano"
                fill
                sizes="120px"
                className="object-contain object-left"
              />
            </span>
          </Link>
          <p className="m-0 text-[14px] leading-[1.55] text-[#EFE6F2]">
            Growing up, with every question welcome. Books, a course and school programmes for girls
            6 to 18.
          </p>
          <div className="mt-1.5 flex gap-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                aria-label={item.label}
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={item.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        {/* Infano */}
        <div className="flex flex-col text-[14px]">
          <strong className="mb-1 text-white">Infano</strong>
          {INFANO_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="inline-flex min-h-[32px] items-center text-[#EFE6F2] no-underline transition hover:text-[#F4A3B4]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Help */}
        <div className="flex flex-col text-[14px]">
          <strong className="mb-1 text-white">Help</strong>
          {HELP_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="inline-flex min-h-[32px] items-center text-[#EFE6F2] no-underline transition hover:text-[#F4A3B4]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Legal */}
        <div className="flex flex-col text-[14px]">
          <strong className="mb-1 text-white">Legal</strong>
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="inline-flex min-h-[32px] items-center text-[#EFE6F2] no-underline transition hover:text-[#F4A3B4]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Reach us */}
        <div className="flex flex-col gap-1 text-[14px]">
          <strong className="mb-1 text-white">Reach us</strong>
          <a
            href="mailto:connect@infano.care"
            className="inline-flex min-h-[32px] items-center text-[#EFE6F2] no-underline transition hover:text-[#F4A3B4]"
          >
            connect@infano.care
          </a>
          <a
            href="https://wa.me/919243019243"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[32px] items-center text-[#EFE6F2] no-underline transition hover:text-[#F4A3B4]"
          >
            WhatsApp +91 92430 19243
          </a>
          <span>Parents: Mon–Sat, 9am–8pm IST</span>
          <span>Schools: Mon–Fri, 9am–6pm IST</span>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mx-auto mt-[30px] flex max-w-[1200px] flex-wrap justify-between gap-[10px] border-t border-white/15 px-6 pt-[18px] text-[13px] text-[#CBBBD3]">
        <span>
          &copy; 2026 BerryBird Technologies Private Limited &middot; Naya Raipur, Chhattisgarh
          &middot; Bangalore, Karnataka
        </span>
        <span>Education, not medical advice. In an emergency call 112 &middot; Childline 1098</span>
      </div>
    </footer>
  );
}
