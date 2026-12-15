'use client';

import { trackMarketing } from '@/lib/marketing-events';
import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import { useRegion } from '@/hooks/use-region';
import { InfanoLogo } from './InfanoLogo';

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
    href: 'https://wa.me/919380228388',
    path: 'M4 20l1.5-4A8 8 0 1 1 8 19zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1 0-2-1-2-2l1-1-1-2z',
  },
];

const FOOTER_COLUMNS = [
  {
    heading: 'FOR PARENTS',
    links: [
      { label: 'Shop by her age', href: '/parents' },
      { label: 'All products & combos', href: '/all-products' },
      { label: 'Find her stage', href: '/parents/quiz' },
      { label: 'Gifts', href: '/parents' },
      { label: 'Coming soon', href: '/parents' },
    ],
  },
  {
    heading: 'FOR GIRLS',
    links: [
      { label: 'GirlHood: HerNext', href: '/course/girlhood-hernext' },
      { label: 'The Awkward Age eBook', href: '/gigi-the-awkward-age-ebook' },
      { label: 'Meet Gigi', href: '/gigi-the-awkward-age-book' },
      { label: 'My Body, My Bubble', href: '/my-body-my-bubble' },
    ],
  },
  {
    heading: 'FOR SCHOOLS',
    links: [
      { label: 'Programme overview', href: '/schools' },
      { label: 'Curriculum', href: '/schools/programme' },
      { label: 'Packages', href: '/schools/packages' },
      { label: 'Free health check', href: '/schools/health-check' },
    ],
  },
  {
    heading: 'COMPANY',
    links: [
      { label: 'About Infano', href: '/about' },
      { label: 'Our experts', href: '/experts' },
      { label: 'Safety & privacy', href: '/safety' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    heading: 'HELP',
    links: [
      { label: 'Help centre', href: '/help' },
      { label: 'Track my order', href: '/help' },
      { label: 'Refunds', href: '/legal#refund' },
      { label: 'Report a concern', href: '/report' },
    ],
  },
];

const TRUST_BADGES = [
  {
    label: 'Expert-reviewed',
    path: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4',
  },
  {
    label: 'Her diary stays hers',
    path: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
  },
  {
    label: 'Secure payments · Razorpay',
    path: 'M4 5h16v14H4zM8 9h8M8 13h5',
  },
  {
    label: 'Discreet delivery · COD',
    path: 'M4 8h16v12H4zM4 8l2-4h12l2 4M10 12h4',
  },
  {
    label: 'No ads to children',
    path: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  },
];

const LEGAL_LINKS = [
  { label: 'Terms', href: '/legal#terms' },
  { label: 'Privacy', href: '/legal#privacy' },
  { label: 'Refunds', href: '/legal#refund' },
  { label: 'Pricing', href: '/legal#pricing' },
  { label: 'Shipping', href: '/legal#shipping' },
  { label: 'Privacy in Hindi', href: '/legal#privacy-hi' },
  { label: 'Refunds in Hindi', href: '/legal#refund-hi' },
  { label: 'Complaints and rights', href: '/legal#grievance' },
];

export function MarketingFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { getLocalizedLink } = useRegion();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setIsSubmitting(true);
    try {
      await apiClient.post('/enquiry/subscribe', { email: trimmed });
      trackMarketing('sign_up');
      setSubscribed(true);
      toast.success("You're subscribed to Gigi's monthly growing-up letter!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="relative bg-[#2E2240] text-[#EFE6F2] overflow-hidden mt-14">
      {/* Organic Blobs */}
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute -left-[120px] top-[30%] w-[380px] h-[380px] bg-[#5A3E9B] opacity-45"
      />
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute left-[80%] -top-[40px] w-[300px] h-[300px] bg-[#C2456A] opacity-[0.18]"
      />

      {/* Paint the wave over the blobs to keep them inside the footer edge. */}
      <svg
        aria-hidden="true"
        width="100%"
        height="60"
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-[1px] left-0"
      >
        <path
          d="M0 0h1440v18c-120 30-240 30-360 8S840 0 720 22 480 52 360 36 120 4 0 24z"
          fill="#FFFAF6"
        />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-6 pt-[110px]">
        {/* Gigi Monthly Letter Card */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-7 items-center rounded-[34px] p-6 sm:px-[34px] sm:py-[30px] border border-white/12"
          style={{
            background:
              'linear-gradient(120deg, rgba(244,163,180,0.18), rgba(183,156,230,0.18))',
          }}
        >
          <div className="flex items-center gap-[18px]">
            <span className="hm-wiggle shrink-0 w-[78px] h-[78px] sm:w-[92px] sm:h-[92px] rounded-full overflow-hidden border-4 border-white bg-[#FBD3DC]">
              <img
                src="/home-template/img/gigi-face.webp"
                alt="Gigi"
                className="w-full h-full object-cover"
              />
            </span>
            <div>
              <span className="font-[var(--font-caveat)] font-bold text-[26px] text-[#F4A3B4] block leading-tight">
                From Gigi, with love
              </span>
              <h2 className="m-0 font-[var(--font-fraunces)] font-black text-[26px] sm:text-[32px] leading-[1.1] text-white">
                One gentle growing-up letter a month.
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <form
              onSubmit={handleSubscribe}
              className="flex gap-2 bg-white rounded-full p-[5px]"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Your email for the monthly letter"
                placeholder="Your email"
                disabled={subscribed || isSubmitting}
                className="flex-1 min-w-0 min-h-[48px] px-4 rounded-full border-none bg-transparent text-[#3D2C4A] text-[15px] placeholder:text-[#9A8AA3] focus:outline-none"
              />
              <button
                type="submit"
                disabled={subscribed || isSubmitting}
                className="shrink-0 min-h-[48px] px-[22px] rounded-full border-none bg-[#C2456A] text-white font-extrabold text-[15px] cursor-pointer hover:bg-[#a8365a] transition-colors disabled:opacity-90"
              >
                {subscribed ? 'Subscribed ✓' : isSubmitting ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
            <span className="text-[13px] text-[#CBBBD3]">
              For parents. No spam, unsubscribe any time.
            </span>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-[1.4fr_repeat(5,minmax(0,1fr))] gap-7 mt-14">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-3 xl:col-span-1 flex flex-col gap-3.5">
            <InfanoLogo href={getLocalizedLink('/')} variant="dark" tabIndex={-1} />
            <p className="m-0 text-[15px] leading-[1.55] text-[#E7DDEE]">
              Growing up, with every question welcome. Books, an expert-led course and school
              programmes for girls 6 to 18, and the parents beside them.
            </p>
            <div className="flex flex-col gap-1 text-[14px]">
              <a
                href="mailto:connect@infano.care"
                className="text-white font-bold no-underline hover:text-[#F4A3B4] transition-colors"
              >
                connect@infano.care
              </a>
              <a
                href="https://wa.me/919380228388"
                target="_blank"
                rel="noreferrer"
                className="text-white font-bold no-underline hover:text-[#F4A3B4] transition-colors"
              >
                WhatsApp +91 9380228388
              </a>
              <span className="text-[#CBBBD3]">
                Parents Mon–Sat 9–8 · Schools Mon–Fri 9–6 IST
              </span>
            </div>
            <div className="flex gap-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="hm-lift2 w-[46px] h-[46px] rounded-full bg-white/10 grid place-items-center hover:bg-white/20 transition-colors"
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

          {/* Link Columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="flex flex-col">
              <strong className="text-white text-[13px] tracking-[0.12em] mb-2">
                {col.heading}
              </strong>
              {col.links.map((link) => (
                <Link
                  key={link.label}
                  href={getLocalizedLink(link.href)}
                  className="text-[#E7DDEE] no-underline min-h-[34px] inline-flex items-center text-[15px] hover:text-[#F4A3B4] transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="flex flex-wrap gap-2 mt-11">
          {TRUST_BADGES.map((badge) => (
            <span
              key={badge.label}
              className="inline-flex items-center gap-2 bg-white/[0.07] border border-white/12 rounded-full px-3.5 py-2 text-[13px] font-bold text-[#F4D9E2]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#F4A3B4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d={badge.path} />
              </svg>
              <span>{badge.label}</span>
            </span>
          ))}
        </div>

        {/* Copyright & Legal Bar */}
        <div className="flex flex-wrap gap-4 items-center justify-between mt-[30px] py-[18px] border-t border-white/14 text-[13px] text-[#CBBBD3]">
          <span className="flex flex-col gap-1">
            <span>© 2026 BerryBird Technologies Private Limited</span>
            <span>Sarjapur, Bangalore, Karnataka</span>
            <span>Naya Raipur, Chhattisgarh</span>
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {LEGAL_LINKS.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <Link
                  href={getLocalizedLink(item.href)}
                  className="text-[#CBBBD3] no-underline hover:text-[#F4A3B4] transition-colors"
                >
                  {item.label}
                </Link>
                {idx < LEGAL_LINKS.length - 1 && <span aria-hidden="true">·</span>}
              </span>
            ))}
          </span>
        </div>

        {/* Emergency Safety Banner */}
        <div className="flex flex-wrap gap-2 items-center justify-center bg-white/[0.06] rounded-[18px] px-4 py-3 text-[13px] text-[#E7DDEE]">
          <span>Education, not medical advice. If a child is in danger:</span>
          <a href="tel:112" className="text-[#FFD86B] font-extrabold no-underline hover:underline">
            112
          </a>
          <span aria-hidden="true">·</span>
          <span>Childline</span>
          <a href="tel:1098" className="text-[#FFD86B] font-extrabold no-underline hover:underline">
            1098
          </a>
          <span>(free, 24×7)</span>
        </div>
      </div>

      {/* Outlined Giant Brand Watermark */}
      <div
        aria-hidden="true"
        className="relative mt-[30px] text-center font-[var(--font-fraunces)] font-black text-[clamp(76px,17vw,260px)] leading-[0.78] tracking-[-0.04em] text-transparent select-none whitespace-nowrap overflow-hidden"
        style={{ WebkitTextStroke: '1.5px rgba(244, 163, 180, 0.35)' }}
      >
        infano.care
      </div>
    </footer>
  );
}
