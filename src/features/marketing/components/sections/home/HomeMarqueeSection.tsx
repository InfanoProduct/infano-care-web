import { MARQUEE_ROW_1, MARQUEE_ROW_2 } from './home-data';

export function HomeMarqueeSection() {
  const row1Doubled = [...MARQUEE_ROW_1, ...MARQUEE_ROW_1];
  const row2Doubled = [...MARQUEE_ROW_2, ...MARQUEE_ROW_2];

  return (
    <section
      aria-label="Questions we answer"
      className="relative overflow-hidden pt-[18px] pb-[26px] flex flex-col gap-3 bg-[#FFFAF6]"
    >
      <div className="hm-mq" aria-hidden="true">
        {row1Doubled.map((item, idx) => (
          <span
            key={idx}
            style={{ background: item.bg }}
            className="shrink-0 rounded-full px-[18px] py-2.5 font-extrabold text-[16px] whitespace-nowrap text-[#3D2C4A] shadow-[0_2px_10px_rgba(61,44,74,0.04)]"
          >
            {item.text}
          </span>
        ))}
      </div>

      <div className="hm-mq hm-mq-rev" aria-hidden="true">
        {row2Doubled.map((item, idx) => (
          <span
            key={idx}
            style={{ background: item.bg }}
            className={`shrink-0 rounded-full px-[18px] py-2.5 font-extrabold text-[16px] whitespace-nowrap shadow-[0_2px_10px_rgba(61,44,74,0.04)] ${
              item.dark ? 'text-white' : 'text-[#3D2C4A]'
            }`}
          >
            {item.text}
          </span>
        ))}
      </div>

      <p className="sr-only">
        Questions girls and parents ask: Is this normal?; Why do I cry so much?; Can I swim on my
        period?; How do I say no to my best friend?; Why is my body changing?; Who can I ask?; Is it
        okay to feel jealous?; What do I pack for school?; Why does everyone look perfect online?;
        Am I growing too slow?; When do I start the period talk?; How do I keep her safe online?; Is
        she ready for this?; What if I say it wrong?; Why won’t she talk to me?; Who can she trust?
      </p>
    </section>
  );
}
