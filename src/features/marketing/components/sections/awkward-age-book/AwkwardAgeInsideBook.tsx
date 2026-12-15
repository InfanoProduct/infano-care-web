import { INSIDE_STATS } from './awkward-age-data';

export function AwkwardAgeInsideBook() {
  return (
    <section className="relative overflow-hidden bg-transparent py-6">
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="bg-[#2E2240] text-white rounded-[34px] p-[34px] grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-[30px] items-center relative overflow-hidden">
          <div className="flex flex-col gap-3">
            <div className="hand text-[28px] text-[#F4A3B4]">inside the book</div>
            <h2 className="m-0 text-[clamp(30px,3.6cqi,44px)] leading-[1.1]">
              A story of every adolescent girl
            </h2>
            <p className="m-0 text-[#E7DDEE]">
              Trusted by parents and teachers. Gigi’s story carries the facts, so it never feels like a lecture.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {INSIDE_STATS.map((stat) => (
              <div
                key={stat.title}
                className="bg-white/8 border border-white/14 rounded-[20px] p-4 flex flex-col gap-1.5"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F4A3B4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={stat.icon} />
                </svg>
                <strong className="text-[22px]">{stat.title}</strong>
                <span className="text-[13px] text-[#E7DDEE]">{stat.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
