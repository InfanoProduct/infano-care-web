'use client';

import React from 'react';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
}

interface HomeGreetingHeaderProps {
  name: string;
  subtitle?: string;
}

export function HomeGreetingHeader({ name, subtitle }: HomeGreetingHeaderProps) {
  return (
    <header className="flex flex-col gap-1">
      <div className="text-lg sm:text-xl font-extrabold text-[#A8365A] leading-tight font-['Baloo_2',sans-serif]">
        {getTimeGreeting()}
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#3D2C4A] leading-tight font-['Baloo_2',sans-serif] m-0">
        {name}
      </h1>
      {subtitle && (
        <p className="m-0 text-xs sm:text-sm font-bold text-[#6E5B7A]">
          {subtitle}
        </p>
      )}
    </header>
  );
}
