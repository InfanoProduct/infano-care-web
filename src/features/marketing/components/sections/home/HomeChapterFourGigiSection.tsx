import Link from 'next/link';

export function HomeChapterFourGigiSection() {
  return (
    <section
      className="relative overflow-hidden py-24"
      style={{ background: 'linear-gradient(180deg, #FFFAF6, #FFF3F5)' }}
    >
      <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" className="pointer-events-none absolute left-[48%] top-[44%] opacity-55">
        <circle cx="12" cy="12" r="9" fill="none" stroke="#C2456A" strokeWidth="2.5" />
      </svg>
      <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" className="pointer-events-none absolute left-[21%] top-[51%] opacity-55">
        <path d="M12 2l2.6 6.4L21 9l-5 4.2L17.5 20 12 16.6 6.5 20 8 13.2 3 9l6.4-.6z" fill="#E0A100" />
      </svg>
      <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" className="pointer-events-none absolute left-[70%] top-[37%] opacity-55">
        <path d="M2 14c3-6 6 6 10 0s7 6 10 0" fill="none" stroke="#C2456A" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6">
        <div className="hm-rv grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-[50px] items-center">
          {/* Art Column */}
          <div className="relative h-[420px] sm:h-[520px]">
            <div
              aria-hidden="true"
              className="hm-wob absolute left-[6%] top-[4%] w-[300px] h-[300px] sm:w-[460px] sm:h-[460px]"
              style={{
                background: 'radial-gradient(circle at 40% 35%, #FFF4C7, #FBD3DC 70%)',
              }}
            />
            <img
              src="/home-template/img/cover-aa.webp"
              loading="lazy"
              alt="Gigi on the cover of The Awkward Age"
              className="hm-wiggle absolute left-[18%] sm:left-[20%] top-[6%] w-[230px] sm:w-[300px] rounded-[10px_18px_18px_10px] shadow-[0_30px_60px_rgba(61,44,74,0.3)]"
            />
            <img
              src="/home-template/img/cover-fg.webp"
              loading="lazy"
              alt="Gigi’s Field Guide cover"
              className="absolute left-[2%] bottom-0 w-[130px] sm:w-[170px] rounded-[8px] shadow-[0_20px_40px_rgba(61,44,74,0.25)] -rotate-[10deg]"
            />
            <div
              className="hm-drift absolute right-0 top-[14%] bg-white rounded-[22px_22px_22px_6px] px-[18px] py-3.5 shadow-[0_14px_28px_rgba(61,44,74,0.14)] max-w-[200px] sm:max-w-[220px] font-extrabold text-[15px]"
              style={{ '--r': '3deg' } as React.CSSProperties}
            >
              Hi bestie! I’m Gigi. I’ve been through it all too.
            </div>
            <div
              className="hm-drift hm-drift-2 absolute right-[6%] bottom-[10%] bg-[#D4EFE4] rounded-[20px] px-3.5 py-2.5 font-extrabold text-[14px]"
              style={{ '--r': '-4deg' } as React.CSSProperties}
            >
              Glow points ✦ +20
            </div>
          </div>

          {/* Copy Column */}
          <div className="flex flex-col gap-4">
            <span className="font-hand text-[30px] text-[#C2456A]">
              Chapter four: meet her new big sister
            </span>
            <h2 className="m-0 font-black text-[38px] sm:text-[50px] leading-[1.05] text-[#3D2C4A]">
              Gigi says what you’re both thinking.
            </h2>
            <p className="m-0 text-[19px] text-[#5E4B6B]">
              Gigi is the funny, honest friend who walks your daughter through periods, crushes,
              group chats and big feelings. She makes the awkward bits laughable, and the hard bits
              feel safe.
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#FBD3DC] rounded-[20px] p-3.5 text-center">
                <strong className="block font-fraunces text-[30px] leading-none">9</strong>
                <span className="text-[13px] font-bold">chapters</span>
              </div>
              <div className="bg-[#E3DAF5] rounded-[20px] p-3.5 text-center">
                <strong className="block font-fraunces text-[30px] leading-none">230</strong>
                <span className="text-[13px] font-bold">illustrated pages</span>
              </div>
              <div className="bg-[#D4EFE4] rounded-[20px] p-3.5 text-center">
                <strong className="block font-fraunces text-[30px] leading-none">36</strong>
                <span className="text-[13px] font-bold">eBook activities</span>
              </div>
            </div>

            <Link
              href="/gigi-the-awkward-age-book"
              className="self-start min-h-[56px] px-[26px] rounded-full bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 hover:bg-[#a8365a] transition-colors shadow-[0_10px_24px_rgba(194,69,106,0.28)]"
            >
              Meet Gigi
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
