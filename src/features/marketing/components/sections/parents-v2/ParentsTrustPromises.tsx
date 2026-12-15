'use client';

import React from 'react';
import { Check, Heart, Lock, Shield } from 'lucide-react';
import { TRUST_PROMISES } from './parents-data';

const ICON_MAP = {
  shield: Shield,
  heart: Heart,
  lock: Lock,
  check: Check,
} as const;

export function ParentsTrustPromises() {
  return (
    <section className="bg-white py-[72px]" aria-labelledby="trust-promises-title">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-9">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="hand text-[28px] text-[#C2456A]">Why parents trust Infano</div>
          <h2
            id="trust-promises-title"
            className="mt-0.5 mb-2.5 font-black text-[clamp(30px,4vw,46px)] leading-[1.1] text-[#3D2C4A]"
          >
            Four promises on every order
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_PROMISES.map((promise) => {
            const Icon = ICON_MAP[promise.icon];
            return (
              <div
                key={promise.title}
                className="bg-white border border-[#F1E4E8] rounded-[26px] p-[22px] flex flex-col gap-2.5"
              >
                <span
                  className="w-[52px] h-[52px] rounded-[16px] grid place-items-center"
                  style={{ background: promise.bg }}
                >
                  <Icon className="w-[26px] h-[26px] text-[#3D2C4A]" strokeWidth={2} />
                </span>
                <strong className="text-[18px] text-[#3D2C4A]">{promise.title}</strong>
                <span className="text-[15px] text-[#4A3A57] leading-[1.5]">{promise.desc}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
