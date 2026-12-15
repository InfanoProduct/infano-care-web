import Image from 'next/image';

const MEDIA_LOGOS = [
  { src: '/news/1.png', alt: 'Media coverage 1' },
  { src: '/news/2.png', alt: 'The Tribune' },
  { src: '/news/3.png', alt: 'Lokmat Times' },
  { src: '/news/4.png', alt: 'Latestly' },
  { src: '/news/5.png', alt: 'India Wire News' },
  { src: '/news/6.png', alt: 'ANI News' },
];

const MARQUEE_ITEMS = [...MEDIA_LOGOS, ...MEDIA_LOGOS];

export function HomeSpotlightSection() {
  return (
    <section
      aria-label="In the Spotlight"
      className="relative overflow-hidden bg-[#FFFAF6] py-20 border-t border-[#F1E4E8]"
    >
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6 text-center mb-10">
        <span className="inline-block rounded-full bg-[#FDEFF0] px-4 py-1 text-[12px] font-black uppercase tracking-[0.18em] text-[#C2456A] mb-3">
          Media
        </span>
        <h2 className="m-0 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]">
          In the <span className="text-[#C2456A]">Spotlight</span>
        </h2>
        <p className="mt-3 max-w-[620px] mx-auto text-[17px] leading-[1.6] text-[#6E5B7A]">
          Leading national media platforms are talking about the change we are bringing to girls
          across India.
        </p>
        <div className="mt-6 h-1 w-20 bg-[#FBD3DC] mx-auto rounded-full" />
      </div>

      <div className="relative w-full overflow-hidden py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-28 bg-gradient-to-r from-[#FFFAF6] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-28 bg-gradient-to-l from-[#FFFAF6] to-transparent"
        />

        <div className="hm-mq hover:[animation-play-state:paused] items-center" style={{ gap: '56px' }}>
          {MARQUEE_ITEMS.map((item, idx) => (
            <div
              key={`${item.src}-${idx}`}
              aria-hidden={idx >= MEDIA_LOGOS.length}
              className="shrink-0 flex items-center justify-center opacity-75 hover:opacity-100 transition-opacity"
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={190}
                height={100}
                className="h-[100px] w-[190px] object-contain block"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

