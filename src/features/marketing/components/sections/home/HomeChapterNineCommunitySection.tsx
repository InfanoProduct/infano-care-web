'use client';

import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { apiClient } from '@/lib/api-client';
import { BLOG_PREVIEWS } from './home-data';

const AGE_OPTIONS = ['6–8', '8–10', '10–14', '15–18'];

export function HomeChapterNineCommunitySection() {
  const [selectedAge, setSelectedAge] = useState(1);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      setSubscribed(true);
      toast.success(`Subscribed for ages ${AGE_OPTIONS[selectedAge]}!`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#FBF8F6] py-24">
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="hm-rv max-w-[760px] mx-auto text-center">
          <div className="font-hand text-[28px] text-[#C2456A]">
            Chapter nine: keep the conversation going
          </div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
            Questions girls ask, answered every week.
          </h2>
        </div>

        {/* Blog Preview Cards */}
        <div className="hm-rv grid grid-cols-1 md:grid-cols-3 gap-[18px]">
          {BLOG_PREVIEWS.map((post) => (
            <Link
              key={post.title}
              href={post.href}
              className="hm-bento flex flex-col overflow-hidden bg-white border border-[#F1E4E8] rounded-[28px] no-underline text-[#3D2C4A]"
            >
              <img
                src={post.imageSrc}
                alt={post.title}
                loading="lazy"
                className="w-full h-[190px] object-cover"
              />
              <span className="p-5 flex flex-col gap-2">
                <span
                  style={{ background: post.categoryBg }}
                  className="self-start rounded-full px-3 py-0.5 text-[12px] font-black"
                >
                  {post.category}
                </span>
                <strong className="font-fraunces text-[21px] leading-[1.2]">{post.title}</strong>
                <span className="text-[13px] text-[#6E5B7A]">{post.meta}</span>
              </span>
            </Link>
          ))}
        </div>

        {/* WhatsApp + Monthly Letter Dual Cards */}
        <div className="hm-rv grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
          {/* WhatsApp Parents' Circle */}
          <div className="relative overflow-hidden bg-[#D4EFE4] rounded-[32px] p-[30px] flex flex-col gap-2.5">
            <span
              aria-hidden="true"
              className="hm-wob pointer-events-none absolute left-[70%] -top-[50px] w-[180px] h-[180px] bg-white opacity-50"
            />
            <span className="relative text-[13px] font-black tracking-[0.1em] text-[#1F6B50]">
              PARENTS’ CIRCLE ON WHATSAPP
            </span>
            <h3 className="relative m-0 text-[30px] leading-tight text-[#3D2C4A]">
              One gentle tip a week. No spam.
            </h3>
            <p className="relative m-0 text-[#3D2C4A]">
              Conversation starters, expert Q&amp;As and early access to new books.
            </p>
            <a
              href="https://wa.me/919380228388"
              target="_blank"
              rel="noreferrer"
              className="relative self-start mt-2 min-h-[52px] px-[22px] rounded-full bg-[#25A366] text-white font-extrabold no-underline inline-flex items-center hover:bg-[#1e8c57] transition-colors"
            >
              Join on WhatsApp
            </a>
          </div>

          {/* Monthly Growing-Up Letter */}
          <div className="relative overflow-hidden bg-[#2E2240] text-white rounded-[32px] p-[30px] flex flex-col gap-3">
            <span
              aria-hidden="true"
              className="hm-wob pointer-events-none absolute left-[70%] -top-[50px] w-[180px] h-[180px] bg-[#5A3E9B] opacity-70"
            />
            <span className="relative text-[13px] font-black tracking-[0.1em] text-[#F4A3B4]">
              THE GROWING-UP LETTER
            </span>
            <h3 className="relative m-0 text-[30px] leading-tight text-white">
              A monthly letter for parents, by age.
            </h3>

            {subscribed ? (
              <p className="hm-fade relative m-0 text-[18px] font-extrabold text-[#FFD86B]">
                You’re in! The next letter for ages {AGE_OPTIONS[selectedAge]} arrives on the 1st.
              </p>
            ) : (
              <>
                <div className="relative flex flex-wrap gap-2">
                  {AGE_OPTIONS.map((opt, idx) => {
                    const active = selectedAge === idx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedAge(idx)}
                        aria-pressed={active}
                        className={`min-h-[40px] px-3.5 rounded-full font-bold text-[14px] cursor-pointer transition-colors ${
                          active
                            ? 'border-none bg-[#F4A3B4] text-[#2E2240]'
                            : 'border-[1.5px] border-white/40 bg-transparent text-white hover:border-white/70'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <form
                  onSubmit={handleSubscribe}
                  className="relative flex gap-2 bg-white rounded-full p-[5px]"
                >
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    aria-label="Your email"
                    placeholder="Your email"
                    className="flex-1 min-w-0 min-h-[46px] px-4 rounded-full border-none bg-transparent text-[#3D2C4A] text-[15px] placeholder:text-[#9A8AA3] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="shrink-0 min-h-[46px] px-5 rounded-full border-none bg-[#C2456A] text-white font-extrabold cursor-pointer hover:bg-[#a8365a] transition-colors disabled:opacity-70"
                  >
                    {isSubmitting ? 'Subscribing…' : 'Subscribe'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
