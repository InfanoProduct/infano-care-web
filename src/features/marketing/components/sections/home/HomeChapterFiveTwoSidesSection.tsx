const FOR_HER_ITEMS = [
  {
    title: 'A world that’s hers',
    desc: 'Worlds to explore, a garden that grows with every lesson.',
  },
  {
    title: 'Games, not lectures',
    desc: 'Myth or fact, sort it, pack it, breathe with the bubble.',
  },
  {
    title: 'Badges & petals',
    desc: 'Calm Mind, True Friend, Cycle Queen and a Glow-Up certificate.',
  },
  {
    title: 'A diary just for her',
    desc: 'Moods, period dates and worries. Nobody else reads it.',
  },
];

const FOR_YOU_ITEMS = [
  {
    title: 'See her progress',
    desc: 'Chapters, lessons and badges in your parent space.',
  },
  {
    title: 'Talk-tonight prompts',
    desc: 'One easy question after each chapter she finishes.',
  },
  {
    title: 'Expert-reviewed',
    desc: 'Our expert council checks every fact.',
  },
  {
    title: 'Safe by design',
    desc: 'Consent first, no ads to children, data never sold.',
  },
];

export function HomeChapterFiveTwoSidesSection() {
  return (
    <section className="relative overflow-hidden py-24 bg-transparent">
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 flex flex-col gap-9">
        <div className="hm-rv max-w-[760px] mx-auto text-center">
          <div className="font-hand text-[28px] text-[#C2456A]">
            Chapter five: two sides, one story
          </div>
          <h2 className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
            Loved by girls. Trusted by parents.
          </h2>
        </div>

        <div className="hm-rv relative grid grid-cols-1 lg:grid-cols-2 rounded-[40px] overflow-hidden shadow-[0_30px_60px_rgba(61,44,74,0.12)]">
          {/* FOR HER */}
          <div
            className="relative p-7 sm:p-10 overflow-hidden"
            style={{ background: 'linear-gradient(160deg, #FBD3DC, #FFF3F5)' }}
          >
            <span
              aria-hidden="true"
              className="hm-wob pointer-events-none absolute left-[70%] -top-[60px] w-[220px] h-[220px] bg-white opacity-50"
            />
            <span className="relative text-[13px] font-black tracking-[0.12em] text-[#A8365A]">
              FOR HER
            </span>
            <h3 className="relative mt-1 mb-[18px] text-[30px] sm:text-[34px] text-[#3D2C4A]">
              “This doesn’t feel like studying.”
            </h3>
            <ul className="relative list-none m-0 p-0 flex flex-col gap-3.5">
              {FOR_HER_ITEMS.map((item) => (
                <li key={item.title} className="flex gap-3 items-start">
                  <span className="shrink-0 w-[34px] h-[34px] rounded-full bg-white text-[#C2456A] grid place-items-center font-black">
                    ✓
                  </span>
                  <span>
                    <strong className="block text-[18px] text-[#3D2C4A]">{item.title}</strong>
                    <span className="text-[15px] text-[#5E4B6B]">{item.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
            <img
              src="/home-template/img/prd-02.webp"
              alt="A girl lying on her bed doing activities on a tablet"
              loading="lazy"
              className="relative mt-[22px] w-full h-[200px] object-cover rounded-[24px]"
            />
          </div>

          {/* FOR YOU */}
          <div className="relative bg-[#2E2240] text-white p-7 sm:p-10 overflow-hidden">
            <span
              aria-hidden="true"
              className="hm-wob pointer-events-none absolute left-[70%] -top-[60px] w-[220px] h-[220px] bg-[#5A3E9B] opacity-70"
            />
            <span className="relative text-[13px] font-black tracking-[0.12em] text-[#F4A3B4]">
              FOR YOU
            </span>
            <h3 className="relative mt-1 mb-[18px] text-[30px] sm:text-[34px] text-white">
              “Finally, the words I needed.”
            </h3>
            <ul className="relative list-none m-0 p-0 flex flex-col gap-3.5">
              {FOR_YOU_ITEMS.map((item) => (
                <li key={item.title} className="flex gap-3 items-start">
                  <span className="shrink-0 w-[34px] h-[34px] rounded-full bg-[#F4A3B4] text-[#2E2240] grid place-items-center font-black">
                    ✓
                  </span>
                  <span>
                    <strong className="block text-[18px] text-white">{item.title}</strong>
                    <span className="text-[15px] text-[#E7DDEE]">{item.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
            <img
              src="/home-template/img/sch-10.webp"
              alt="A family talking together over dinner"
              loading="lazy"
              className="relative mt-[22px] w-full h-[200px] object-cover rounded-[24px]"
            />
          </div>

          {/* Center "&" Badge */}
          <span
            aria-hidden="true"
            className="hidden lg:grid place-items-center absolute left-1/2 top-[60px] -translate-x-1/2 w-[84px] h-[84px] rounded-full bg-[#FFF4C7] border-[6px] border-white font-fraunces font-black text-[22px] text-[#3D2C4A] shadow-md"
          >
            &amp;
          </span>
        </div>
      </div>
    </section>
  );
}
