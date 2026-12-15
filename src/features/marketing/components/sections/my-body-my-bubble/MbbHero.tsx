'use client';

interface MbbHeroProps {
  price: number | null;
  mrp: number | null;
  busy: boolean;
  onBuy: () => void;
}

export function MbbHero({ price, mrp, busy, onBuy }: MbbHeroProps) {
  return (
    <section
      className="hero relative overflow-hidden pt-[56px] pb-[96px]"
      aria-labelledby="hero-h"
      style={{
        background: 'linear-gradient(160deg, #FFE9D6 0%, #FCE1EC 45%, #E6DDFA 100%)',
      }}
    >
      <span
        aria-hidden="true"
        className="dots absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(90,67,133,.12) 1.5px, transparent 1.5px)',
          backgroundSize: '26px 26px',
        }}
      />
      <span aria-hidden="true" className="bub left-[6%] h-[46px] w-[46px]" style={{ animationDelay: '-1s' }} />
      <span aria-hidden="true" className="bub left-[22%] h-[22px] w-[22px]" style={{ animationDelay: '-6s' }} />
      <span aria-hidden="true" className="bub left-[41%] h-[34px] w-[34px]" style={{ animationDelay: '-3s' }} />
      <span aria-hidden="true" className="bub left-[58%] h-[18px] w-[18px]" style={{ animationDelay: '-9s' }} />
      <span aria-hidden="true" className="bub left-[77%] h-[52px] w-[52px]" style={{ animationDelay: '-4.5s' }} />
      <span aria-hidden="true" className="bub left-[93%] h-[26px] w-[26px]" style={{ animationDelay: '-11s' }} />

      <svg aria-hidden="true" className="twinkle absolute left-[47%] top-[12%]" width="22" height="22" viewBox="0 0 24 24">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#F2B544" />
      </svg>
      <svg aria-hidden="true" className="twinkle t2 absolute left-[4%] top-[70%]" width="16" height="16" viewBox="0 0 24 24">
        <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#F2B544" />
      </svg>

      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center gap-[40px] px-[24px]">
        <div className="rise-in flex min-w-0 flex-[1_1_470px] flex-col gap-[20px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <span
              className="rounded-full bg-white px-[14px] py-[6px] text-[13px] font-black tracking-[.08em] text-[#5A4385]"
              style={{ boxShadow: '0 6px 14px rgba(90,67,133,.12)' }}
            >
              INTERACTIVE STORY eBOOK
            </span>
            <span className="rounded-full bg-[#E8574A] px-[14px] py-[6px] text-[13px] font-black tracking-[.08em] text-white">
              AGES 6–10
            </span>
          </div>

          <div
            className="title font-extrabold leading-[.92] tracking-[-.01em] text-[#E8574A]"
            aria-hidden="true"
            style={{
              fontFamily: "'Baloo 2', sans-serif",
              fontSize: 'clamp(46px, 6cqi, 84px)',
            }}
          >
            My B<span className="obub"><span className="eyes" /></span>dy,
            <br />
            My Bubble
          </div>

          <h1
            id="hero-h"
            className="m-0 font-black leading-[1.08] text-[#3D2C4A]"
            style={{ fontSize: 'clamp(30px, 3.4cqi, 46px)' }}
          >
            Give her a <span className="wavy">brave voice</span>, before she ever needs it.
          </h1>

          <p className="m-0 max-w-[560px] text-[19px] leading-[1.6] text-[#4A3A57]">
            A read-aloud adventure where Tara, her bubble friend Bubbli and Jugnu the firefly teach body safety in words a 6-year-old understands, with 20+ games that let her practise it until it sticks.
          </p>

          <div className="flex flex-wrap items-center gap-[12px]">
            <button
              type="button"
              disabled={busy}
              onClick={onBuy}
              className="shine relative inline-flex min-h-[60px] items-center gap-[10px] overflow-hidden rounded-full border-0 bg-[#E8574A] px-[28px] text-[18px] font-black text-white disabled:opacity-70"
              style={{
                boxShadow: '0 8px 0 #B83A30, 0 18px 30px rgba(232,87,74,.35)',
              }}
            >
              {busy ? 'Opening checkout…' : price !== null ? `Get the eBook · ₹${price}` : 'Get the eBook'}
            </button>
            <span className="flex flex-col leading-[1.2]">
              {mrp !== null && (
                <span className="font-bold text-[#6E5B7A] line-through">₹{mrp}</span>
              )}
              <span className="text-[15px] font-black text-[#24735A]">Launch offer</span>
            </span>
            <a href="#play" className="ml-[6px] font-extrabold text-[#5A4385] no-underline hover:underline">
              See the activities ↓
            </a>
          </div>

          <ul className="m-0 mt-[4px] flex list-none flex-wrap gap-[8px] p-0">
            <li className="rounded-full bg-white/80 px-[14px] py-[7px] text-[14px] font-extrabold">
              61 illustrated pages
            </li>
            <li className="rounded-full bg-white/80 px-[14px] py-[7px] text-[14px] font-extrabold">
              20+ activities
            </li>
            <li className="rounded-full bg-white/80 px-[14px] py-[7px] text-[14px] font-extrabold">
              Read aloud in 22 voices
            </li>
            <li className="rounded-full bg-white/80 px-[14px] py-[7px] text-[14px] font-extrabold">
              Phone, tablet &amp; laptop
            </li>
          </ul>
        </div>

        <div className="relative flex min-h-[420px] min-w-0 flex-[1_1_460px] items-center justify-center sm:min-h-[560px]">
          <div className="stage relative aspect-square w-[560px] max-w-full">
            <span aria-hidden="true" className="halo2 absolute left-[6%] top-[12%] h-[88%] w-[88%] rounded-full" />
            <span
              aria-hidden="true"
              className="halo3 absolute left-[1%] top-[7%] h-[98%] w-[98%] rounded-full border-2 border-dashed border-[rgba(90,67,133,.22)]"
            />
            <div className="hfloat absolute inset-0">
              <img
                src="/my-body-my-bubble/promo/assets/f8a7645cfbc6d0bb6ceb0fe5033b2a6b.webp"
                alt="Tara holding her Bubble Map inside a big rainbow bubble, with Bubbli beside her, Jugnu the firefly glowing and Chupchap the grey cloud whispering “shhh”"
                className="absolute inset-0 block h-full w-full"
              />
              <span
                aria-hidden="true"
                className="sheen absolute left-[8%] top-[14%] h-[84%] w-[84%] overflow-hidden rounded-full"
              >
                <span />
              </span>
              <span
                aria-hidden="true"
                className="chupseq absolute left-[2.93%] top-[2.93%] w-[27.34%]"
                style={{ transformOrigin: '70% 80%' }}
              >
                <img
                  src="/my-body-my-bubble/promo/assets/47d0ac702998640adeba0cd1c9b2f2d3.webp"
                  alt=""
                  className="chupsway block w-full"
                />
              </span>
              <span aria-hidden="true" className="jugseq absolute left-[68.36%] top-[13.18%] w-[24.41%]">
                <img
                  src="/my-body-my-bubble/promo/assets/7384c0838c4f8d34580c68a6897a5f25.webp"
                  alt=""
                  className="jughover block w-full"
                />
              </span>
            </div>

            <svg aria-hidden="true" className="twinkle absolute left-[4%] top-[46%]" width="22" height="22" viewBox="0 0 24 24">
              <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#F2B544" />
            </svg>
            <svg aria-hidden="true" className="twinkle t2 absolute left-[92%] top-[62%]" width="16" height="16" viewBox="0 0 24 24">
              <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#C8B6F5" />
            </svg>
            <svg aria-hidden="true" className="twinkle absolute left-[30%] top-[96%]" width="14" height="14" viewBox="0 0 24 24">
              <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#F7B4C3" />
            </svg>

            <div
              className="say1 absolute left-[29%] top-0 whitespace-nowrap rounded-[18px_18px_18px_4px] bg-[#3D3A4F] px-[16px] py-[10px] text-[16px] font-extrabold leading-[1.3] text-white"
              style={{ boxShadow: '0 12px 24px rgba(61,44,74,.25)' }}
            >
              Shhh… good girls stay quiet.
            </div>
            <div
              className="say2 absolute right-[-2%] top-[50%] whitespace-nowrap rounded-[22px_22px_22px_4px] bg-[#E8574A] px-[18px] py-[12px] text-[24px] font-extrabold leading-[1.05] text-white"
              style={{
                fontFamily: "'Baloo 2', sans-serif",
                boxShadow: '0 8px 0 #B83A30, 0 16px 28px rgba(232,87,74,.35)',
              }}
            >
              NO! I’m telling
              <br />
              Mumma!
            </div>
          </div>
        </div>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="absolute bottom-[-1px] left-0 block h-[80px] w-full"
      >
        <path
          d="M0 50 C 180 0 360 0 540 40 S 900 90 1080 50 S 1320 10 1440 40 V90 H0z"
          fill="#FFFAF6"
        />
      </svg>
    </section>
  );
}
