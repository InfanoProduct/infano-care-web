export function HomeChapterOneSection() {
  return (
    <section className="relative overflow-hidden bg-[#2E2240] py-24">
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute -left-[80px] -top-[80px] w-[300px] h-[300px] bg-[#5A3E9B] opacity-50"
      />
      <span
        aria-hidden="true"
        className="hm-wob pointer-events-none absolute left-[85%] top-[60%] w-[260px] h-[260px] bg-[#C2456A] opacity-25"
      />

      <div className="relative max-w-[1240px] mx-auto px-5 sm:px-6">
        <div className="hm-rv grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-[50px] items-center">
          <div className="flex flex-col gap-[18px]">
            <span className="font-hand text-[30px] text-[#F4A3B4]">Chapter one: the silence</span>
            <h2 className="m-0 font-black text-[38px] sm:text-[50px] leading-[1.05] text-white">
              Somewhere between 6 and 18, the questions start.
              <br />
              <span className="text-[#F4A3B4]">Most of them go unasked.</span>
            </h2>
            <p className="m-0 text-[19px] text-[#E7DDEE]">
              She’s too shy to ask. You’re not sure what to say, or when. So she asks the internet,
              or a friend who knows just as little. Infano fills that silence with kind, true
              answers, for her and for you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="bg-white/[0.08] rounded-[26px] p-[22px]">
              <strong className="font-fraunces text-[54px] leading-none text-[#F4A3B4] block">
                120M+
              </strong>
              <p className="mt-1.5 mb-0 text-[#E7DDEE]">adolescent girls in India</p>
            </div>
            <div className="bg-white/[0.08] rounded-[26px] p-[22px]">
              <strong className="font-fraunces text-[54px] leading-none text-[#FFD86B] block">
                73%
              </strong>
              <p className="mt-1.5 mb-0 text-[#E7DDEE]">
                have no trusted adult to discuss menstrual health with
              </p>
            </div>
            <div className="sm:col-span-2 bg-white text-[#3D2C4A] rounded-[26px] p-[22px] flex gap-4 items-center">
              <span className="hm-wiggle shrink-0 w-16 h-16 rounded-full bg-[#FBD3DC] grid place-items-center font-fraunces font-black text-[30px] text-[#C2456A]">
                ?
              </span>
              <span className="text-[18px] font-bold leading-snug">
                “I thought something was wrong with me.”
                <span className="block text-[14px] font-semibold text-[#6E5B7A] mt-0.5">
                  What we hear from girls, again and again.
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
