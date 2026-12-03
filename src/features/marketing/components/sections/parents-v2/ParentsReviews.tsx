'use client';

import React from 'react';
import { PARENT_REVIEWS } from './parents-data';

export function ParentsReviews() {
  return (
    <section className="py-[72px]" aria-labelledby="parent-reviews-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Parents, in their words</div>
          <h2
            id="parent-reviews-title"
            className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
          >
            Real reviews, grouped by her age
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
          {PARENT_REVIEWS.map((review) => (
            <figure
              key={review.by}
              className="tilt m-0 rounded-[6px_6px_24px_6px] p-[22px] flex flex-col gap-3 shadow-[0_10px_20px_rgba(61,44,74,0.08)]"
              style={
                {
                  '--r': review.rot,
                  background: review.bg,
                } as React.CSSProperties
              }
            >
              <blockquote className="hand m-0 text-[25px] leading-[1.25] text-[#3D2C4A]">
                {review.quote}
              </blockquote>
              <figcaption className="text-[14px] font-bold text-[#5E4B6B]">{review.by}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
