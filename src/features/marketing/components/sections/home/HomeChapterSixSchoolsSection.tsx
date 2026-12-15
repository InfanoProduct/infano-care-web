import Link from 'next/link';

export function HomeChapterSixSchoolsSection() {
  return (
    <section className="relative overflow-hidden bg-[#FBF8F6] py-24">
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute left-[88%] -top-[60px] w-[240px] h-[240px] bg-[#E3DAF5] opacity-60"
      />

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6">
        <div className="hm-rv grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-11 items-center">
          {/* Photo Collage */}
          <div className="relative h-[400px] sm:h-[480px]">
            <img
              src="/home-template/img/sch-05.webp"
              loading="lazy"
              alt="Teachers walking through a school corridor"
              className="absolute left-0 top-0 w-[70%] h-[250px] sm:h-[300px] object-cover rounded-[30px] shadow-[0_24px_50px_rgba(61,44,74,0.2)]"
            />
            <img
              src="/home-template/img/sch-06.webp"
              loading="lazy"
              alt="A classroom session with a facilitator"
              className="absolute right-0 top-[100px] sm:top-[120px] w-[56%] h-[190px] sm:h-[230px] object-cover rounded-[30px] border-8 border-white shadow-[0_24px_50px_rgba(61,44,74,0.2)] rotate-[3deg]"
            />
            <img
              src="/home-template/img/sch-11.webp"
              loading="lazy"
              alt="A smiling student holding an activity sheet"
              className="absolute left-[12%] bottom-0 w-[44%] h-[160px] sm:h-[190px] object-cover rounded-[26px] border-8 border-white shadow-[0_24px_50px_rgba(61,44,74,0.2)] -rotate-4"
            />
            <span
              className="hm-drift absolute right-[4%] sm:right-[6%] bottom-[8%] bg-[#FFF4C7] rounded-full px-4 py-2.5 font-extrabold text-[14px] sm:text-[15px] shadow-[0_12px_24px_rgba(61,44,74,0.12)]"
              style={{ '--r': '-6deg' } as React.CSSProperties}
            >
              Free school health check
            </span>
          </div>

          {/* Copy Column */}
          <div className="flex flex-col gap-4">
            <span className="font-hand text-[30px] text-[#C2456A]">
              Chapter six: in her classroom
            </span>
            <h2 className="m-0 font-black text-[36px] sm:text-[46px] leading-[1.05] text-[#3D2C4A]">
              Schools bring Infano to every girl in the class.
            </h2>
            <p className="m-0 text-[18px] text-[#5E4B6B]">
              A year-long programme for grades 6 to 12: expert sessions, menstrual-health packs,
              life-skills activities, and parent and teacher sessions, all mapped onto your school
              calendar.
            </p>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#E3DAF5] rounded-[20px] p-3.5">
                <strong className="block font-fraunces text-[28px] leading-tight">20+</strong>
                <span className="text-[13px] font-bold">partner schools</span>
              </div>
              <div className="bg-[#D4EFE4] rounded-[20px] p-3.5">
                <strong className="block font-fraunces text-[28px] leading-tight">3,500+</strong>
                <span className="text-[13px] font-bold">girls reached</span>
              </div>
              <div className="bg-[#FBD3DC] rounded-[20px] p-3.5">
                <strong className="block font-fraunces text-[28px] leading-tight">6–12</strong>
                <span className="text-[13px] font-bold">grades covered</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/schools"
                className="min-h-[56px] px-[26px] rounded-full bg-[#C2456A] text-white font-extrabold text-[17px] no-underline inline-flex items-center justify-center gap-2 hover:bg-[#a8365a] transition-colors shadow-[0_10px_24px_rgba(194,69,106,0.28)]"
              >
                Explore the programme
              </Link>
              <Link
                href="/schools/health-check"
                className="min-h-[56px] px-6 rounded-full border-2 border-[#3D2C4A] bg-transparent text-[#3D2C4A] font-extrabold text-[17px] no-underline inline-flex items-center justify-center hover:bg-[#3D2C4A]/5 transition-colors"
              >
                Take the health check
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
