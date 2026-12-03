import Link from 'next/link';

const CTA_PETALS = [
  { left: '4%', delay: '0s', bg: '#F4A3B4' },
  { left: '13%', delay: '0.8s', bg: '#FFD86B' },
  { left: '22%', delay: '1.6s', bg: '#C2B0EA' },
  { left: '31%', delay: '2.4s', bg: '#F4A3B4' },
  { left: '40%', delay: '3.2s', bg: '#FFD86B' },
  { left: '49%', delay: '4.0s', bg: '#C2B0EA' },
  { left: '58%', delay: '4.8s', bg: '#F4A3B4' },
  { left: '67%', delay: '5.6s', bg: '#FFD86B' },
  { left: '76%', delay: '6.4s', bg: '#C2B0EA' },
  { left: '85%', delay: '7.2s', bg: '#F4A3B4' },
  { left: '94%', delay: '8.0s', bg: '#FFD86B' },
];

const STAGE_CARDS = [
  { ages: '6–8', name: 'Little Me', bg: '#FFE3CC', color: '#9A4A16', href: '/parents#age' },
  { ages: '8–10', name: 'Getting Ready', bg: '#D4EFE4', color: '#24735A', href: '/parents#age' },
  { ages: '10–14', name: 'The Awkward Age', bg: '#E3DAF5', color: '#5A4385', href: '/parents#age' },
  { ages: '15–18', name: 'My Pace', bg: '#D8ECF8', color: '#2F6494', href: '/parents#age' },
];

export function HomeFinalCtaSection() {
  return (
    <section className="relative overflow-hidden py-24 bg-transparent">
      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6">
        <div
          className="hm-rv relative overflow-hidden rounded-[44px] px-6 py-12 sm:px-11 sm:py-[60px] text-white text-center flex flex-col items-center gap-[18px]"
          style={{
            background: 'linear-gradient(140deg, #3D2C4A, #5A3E9B 60%, #C2456A)',
          }}
        >
          {CTA_PETALS.map((petal, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="hm-petal pointer-events-none"
              style={{
                left: petal.left,
                top: '-20px',
                animationDelay: petal.delay,
                background: petal.bg,
              }}
            />
          ))}

          <span
            aria-hidden="true"
            className="hm-wob pointer-events-none absolute left-[70%] -top-[80px] w-[320px] h-[320px] bg-[#C2456A] opacity-35"
          />

          <span className="relative font-hand text-[32px] text-[#F4A3B4]">
            The last chapter is hers to write
          </span>
          <h2 className="relative m-0 font-black text-[42px] sm:text-[60px] leading-[1.02] text-white max-w-[860px]">
            Start where she is today.
          </h2>
          <p className="relative m-0 text-[19px] text-[#E7DDEE]">
            How old is she? We’ll show you the right place to begin.
          </p>

          <div className="relative flex flex-wrap gap-3 justify-center">
            {STAGE_CARDS.map((card) => (
              <Link
                key={card.ages}
                href={card.href}
                style={{ background: card.bg, color: card.color }}
                className="hm-lift2 min-w-[155px] sm:min-w-[170px] rounded-[26px] px-5 py-4 no-underline flex flex-col items-center"
              >
                <strong className="font-fraunces text-[32px] leading-none">{card.ages}</strong>
                <span className="font-extrabold mt-1">{card.name}</span>
              </Link>
            ))}
          </div>

          <Link
            href="/parents/quiz"
            className="relative text-[#FFD86B] font-extrabold no-underline hover:underline"
          >
            Not sure? Take the 1-minute stage quiz →
          </Link>
        </div>
      </div>
    </section>
  );
}
