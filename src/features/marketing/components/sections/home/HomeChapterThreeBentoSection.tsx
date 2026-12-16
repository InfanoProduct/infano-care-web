'use client';

import Link from 'next/link';
import { useShopProducts, formatInrLive } from '@/hooks/use-shop-products';
import { EXPERTS_LIST } from './home-data';

export function HomeChapterThreeBentoSection() {
  const { getPrice } = useShopProducts();
  const hernextPrice = formatInrLive(getPrice('girlhood-hernext-foundation'));
  const bookPrice = formatInrLive(getPrice('the-awkward-age-book'));
  const ebookPrice = formatInrLive(getPrice('the-awkward-age-ebook'));
  const wbPrice = formatInrLive(getPrice('the-awkward-age-workbook'));
  const printBundlePrice = formatInrLive(getPrice('print-reader-bundle'));
  const bubblePrice = formatInrLive(getPrice('my-body-my-bubble-ebook'));
  return (
    <section className="relative overflow-hidden bg-white py-24">
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute -left-[90px] top-[10%] w-[260px] h-[260px] bg-[#FFF4C7] opacity-60"
      />

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="hm-rv max-w-[760px] mx-auto text-center">
          <div className="font-hand text-[28px] text-[#C2456A]">Chapter three: what we make</div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
            Books she’ll love. A course she’ll finish. Programmes schools trust.
          </h2>
        </div>

        {/* Bento Grid */}
        <div className="hm-rv grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-[minmax(260px,auto)] gap-[18px]">
          {/* Featured 2x2: GirlHood HerNext */}
          <Link
            href="/course/girlhood-hernext"
            className="hm-bento md:col-span-2 lg:row-span-2 relative overflow-hidden rounded-[32px] p-[26px] no-underline text-[#3D2C4A] flex flex-col gap-2 min-h-[260px]"
            style={{ background: 'linear-gradient(150deg, #FBD3DC, #F4A3B4)' }}
          >
            <span className="relative z-10 self-start bg-white text-[#A8365A] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              {hernextPrice ? `EXPERT-LED COURSE · ${hernextPrice}` : 'EXPERT-LED COURSE · GIRLS 10–14'}
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05] max-w-[340px]">
              GirlHood: HerNext
            </strong>
            <span className="relative z-10 text-[15px] max-w-[320px]">
              An expert-led video course, built with a menstrual health specialist and a counselling
              psychologist. 15 Hinglish lessons in 4 worlds, a game after every lesson, badges, and
              a diary only she can read.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#A8365A] pt-4">
              Explore the expert-led course →
            </span>

            {/* Phone Mockup */}
            <div className="hm-tilt-in hidden sm:block absolute right-[20px] lg:right-[30px] -bottom-[40px] w-[200px] lg:w-[230px] h-[380px] lg:h-[440px] rounded-[36px] bg-[#2E2240] p-2.5 shadow-[0_30px_60px_rgba(61,44,74,0.35)] rotate-6">
              <img
                src="/home-template/img/hernext-screen.webp"
                alt="HerNext app screen"
                loading="lazy"
                className="w-full h-full object-cover rounded-[28px]"
              />
            </div>

            {/* Course Highlights Pill Stack */}
            <div className="hidden lg:flex relative z-10 mt-3 flex-col gap-2.5 max-w-[300px]">
              <div className="flex items-center gap-2.5 bg-white/88 rounded-[18px] px-3 py-2">
                <div className="flex">
                  {EXPERTS_LIST.map((expert, idx) => (
                    <span
                      key={expert.name}
                      style={{ background: expert.bg }}
                      className={`shrink-0 relative block w-10 h-10 rounded-full overflow-hidden border-[3px] border-white ${
                        idx === 0 ? 'ml-0' : '-ml-2.5'
                      }`}
                    >
                      <img
                        src={expert.imageSrc}
                        alt={expert.name}
                        loading="lazy"
                        style={{ objectPosition: expert.objectPosition }}
                        className="w-full h-full object-cover"
                      />
                    </span>
                  ))}
                </div>
                <span className="text-[13px] font-extrabold leading-tight">
                  Lessons led by our
                  <br />
                  expert council
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <span className="bg-white/88 rounded-[14px] py-2 px-1">
                  <strong className="block font-fraunces text-[22px] leading-none">15</strong>
                  <span className="text-[11px] font-extrabold">video lessons</span>
                </span>
                <span className="bg-white/88 rounded-[14px] py-2 px-1">
                  <strong className="block font-fraunces text-[22px] leading-none">4</strong>
                  <span className="text-[11px] font-extrabold">worlds</span>
                </span>
                <span className="bg-white/88 rounded-[14px] py-2 px-1">
                  <strong className="block font-fraunces text-[22px] leading-none">1</strong>
                  <span className="text-[11px] font-extrabold">certificate</span>
                </span>
              </div>

              <span className="self-start bg-[#3D2C4A] text-white rounded-full px-3 py-1 text-[12px] font-extrabold">
                {hernextPrice ? `${hernextPrice} launch price · lifetime access` : 'Lifetime access'}
              </span>
            </div>
          </Link>

          {/* The Awkward Age Book */}
          <Link
            href="/gigi-the-awkward-age-book"
            className="hm-bento md:col-span-2 relative overflow-hidden bg-[#E3DAF5] rounded-[32px] p-[26px] no-underline text-[#3D2C4A] flex flex-col gap-2 min-h-[260px]"
          >
            <span className="relative z-10 self-start bg-white text-[#5A4385] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              {bookPrice ? `BOOK · ${bookPrice}` : 'BOOK'}
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05] max-w-[340px]">
              The Awkward Age
            </strong>
            <span className="relative z-10 text-[15px] max-w-[300px]">
              Gigi’s 230-page illustrated guide to periods, feelings, friends and life online.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#5A4385]">
              See inside the book →
            </span>
            <div className="hm-tilt-in hidden sm:block absolute right-[22px] top-[22px] w-[150px] rotate-[5deg]">
              <img
                src="/home-template/img/cover-aa.webp"
                alt="The Awkward Age cover"
                loading="lazy"
                className="w-[150px] rounded-[4px_10px_10px_4px] shadow-[0_20px_34px_rgba(61,44,74,0.3)]"
              />
            </div>
          </Link>

          {/* eBook */}
          <Link
            href="/gigi-the-awkward-age-ebook"
            className="hm-bento relative overflow-hidden bg-[#D8ECF8] rounded-[32px] p-[26px] no-underline text-[#3D2C4A] flex flex-col gap-2 min-h-[260px]"
          >
            <span className="relative z-10 self-start bg-white text-[#2F6494] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              {ebookPrice ? `eBOOK · ${ebookPrice}` : 'eBOOK'}
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05]">
              Read it. Play it.
            </strong>
            <span className="relative z-10 text-[15px]">
              The whole book online with activities after every chapter.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#2F6494]">Try a demo →</span>
          </Link>

          {/* Workbook */}
          <Link
            href="/all-products"
            className="hm-bento relative overflow-hidden bg-[#FFF4C7] rounded-[32px] p-[26px] no-underline text-[#3D2C4A] flex flex-col gap-2 min-h-[260px]"
          >
            <span className="relative z-10 self-start bg-white text-[#7A5A10] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              {wbPrice ? `WORKBOOK · ${wbPrice}` : 'WORKBOOK'}
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05]">
              Gigi’s Field Guide
            </strong>
            <span className="relative z-10 text-[15px]">
              90 pages she writes, draws and sticks in.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#7A5A10]">
              {printBundlePrice ? `Pair it ${printBundlePrice} →` : 'Pair with the book →'}
            </span>
          </Link>

          {/* My Body, My Bubble */}
          <Link
            href="/all-products"
            className="hm-bento md:col-span-2 relative overflow-hidden bg-[#FFE3CC] rounded-[32px] p-[26px] no-underline text-[#3D2C4A] flex flex-col gap-2 min-h-[260px]"
          >
            <span className="relative z-10 self-start bg-white text-[#9A4A16] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              {bubblePrice ? `AGES 6–10 · eBOOK ${bubblePrice}` : 'AGES 6–10 · eBOOK'}
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05] max-w-[340px]">
              My Body, My Bubble
            </strong>
            <span className="relative z-10 text-[15px] max-w-[300px]">
              Tara’s picture story about body safety: No, Go, Tell. Paperback set coming soon.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#9A4A16]">Meet Tara →</span>
            <img
              src="/home-template/img/cover-bb.webp"
              alt="My Body, My Bubble cover"
              loading="lazy"
              className="hm-tilt-in hidden sm:block absolute right-[20px] top-[20px] w-[180px] rounded-[12px] shadow-[0_18px_30px_rgba(61,44,74,0.25)] -rotate-4"
            />
          </Link>

          {/* Schools Programme */}
          <Link
            href="/schools"
            className="hm-bento md:col-span-2 relative overflow-hidden bg-[#2E2240] rounded-[32px] p-[26px] no-underline text-white flex flex-col gap-2 min-h-[260px]"
          >
            <span className="relative z-10 self-start bg-white text-[#A8365A] rounded-full px-3 py-[3px] text-[12px] font-black tracking-[0.08em]">
              FOR SCHOOLS · GRADES 6–12
            </span>
            <strong className="relative z-10 font-fraunces text-[30px] leading-[1.05] max-w-[340px] text-white">
              A year-long wellbeing programme
            </strong>
            <span className="relative z-10 text-[15px] max-w-[310px] text-[#E7DDEE]">
              Menstrual health, life skills, parent sessions and an MHM pack, mapped to your school
              year.
            </span>
            <span className="relative z-10 mt-auto font-black text-[#F4A3B4]">
              Book a school consultation →
            </span>
            <img
              src="/home-template/img/sch-01.webp"
              alt="A facilitator leading a class discussion"
              loading="lazy"
              className="hm-tilt-in hidden sm:block absolute -right-[30px] top-[24px] w-[250px] h-[190px] object-cover rounded-[22px] border-[6px] border-white rotate-[5deg]"
            />
          </Link>
        </div>

        <div className="text-center">
          <Link
            href="/all-products"
            className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A]/5 transition-colors"
          >
            See all products and combos
          </Link>
        </div>
      </div>
    </section>
  );
}
