'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { useDaughterState } from './daughter-state';
import { useLearnerCourseState } from '@/hooks/use-course';
import { Home, Compass, Star, Calendar, BookOpen, BookMarked, LogOut, Users } from 'lucide-react';

interface DaughterShellProps {
  children: React.ReactNode;
  gigiTip?: string;
}

export function DaughterShell({
  children,
  gigiTip = 'Drink water and stretch a little today. Your body will thank you!'
}: DaughterShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { clearAuth, activeProfile, learners } = useAuthStore();
  const { currentLearner, totalPetals: localPetals } = useDaughterState();
  const { data: learnerState } = useLearnerCourseState();
  const activeLearner =
    (activeProfile?.type === 'DAUGHTER' ? activeProfile.learner : null) || learners?.[0] || null;
  const totalPetals = learnerState ? learnerState.learner.petalsCount : localPetals;
  const streakDays = learnerState?.learner?.streakDays ?? currentLearner?.streakDays ?? 1;

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  const navItems = [
    { href: '/dashboard', label: 'Home', icon: Home, matchExact: true },
    { href: '/dashboard/reading-space', label: 'Reading Space', icon: BookMarked },
    { href: '/dashboard/journey', label: 'Journey', icon: Compass },
    { href: '/dashboard/badges', label: 'Badges', icon: Star },
    { href: '/dashboard/diary', label: 'Diary', icon: Calendar },
    { href: '/dashboard/journal', label: 'Journal', icon: BookOpen },
  ];

  const isActive = (item: { href: string; matchExact?: boolean }) => {
    if (item.matchExact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + '/');
  };

  return (
    <div className="min-h-screen bg-[#FFFAF6] text-[#3D2C4A] font-['Noto_Sans',sans-serif]">
      <div className="flex flex-wrap items-start max-w-[1280px] mx-auto pb-20 lg:pb-8">
        {/* Left Rail (Desktop) */}
        <nav
          aria-label="Her menu"
          className="hidden lg:flex flex-col gap-1.5 w-[220px] p-6 shrink-0 sticky top-0"
        >
          {/* Logo */}
          <div className="px-2 pb-5">
            <Link href="/dashboard" className="relative h-14 w-44 block hover:opacity-90 transition-opacity">
              <Image
                src="/logo/infano-logo-for-light-bg.png"
                alt="Infano"
                fill
                sizes="176px"
                className="object-contain object-left"
                priority
              />
            </Link>
          </div>

          {/* Nav Links */}
          {navItems.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 min-h-[48px] px-3.5 rounded-2xl transition-colors ${
                  active
                    ? 'font-bold bg-[#FDEFF0] text-[#A8365A]'
                    : 'font-semibold text-[#3D2C4A] hover:bg-white'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Gigi's Tip */}
          <div className="mt-6 bg-[#FFF4C7] rounded-[20px] p-4 text-xs leading-relaxed text-[#3D2C4A] shadow-xs">
            <strong className="block text-sm font-bold mb-1 text-[#7A5A0C]">Gigi&apos;s tip</strong>
            {gigiTip}
          </div>

          {/* Unified Learner Profile & Switcher */}
          <Link
            href="/dashboard/picker"
            className="mt-3 flex items-center gap-3 rounded-2xl border border-[#F1E4E8] bg-white px-3.5 py-2.5 transition-colors hover:bg-[#FAF6FB]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#F4A3B4] to-[#C9B3EF] text-sm font-bold text-white">
              {(activeLearner?.name || 'Y').charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-bold text-[#3D2C4A]">
                {activeLearner?.name || 'My Profile'}
              </span>
              <span className="block text-[11px] font-semibold text-[#6E5B7A]">Switch profile</span>
            </span>
          </Link>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-7 flex flex-col gap-6">
          {/* Shared Daughter Status Bar (Petals, Streak, Profile) */}
          <div className="flex items-center justify-end gap-2.5 flex-wrap">
            <Link
              href="/dashboard/badges/shop"
              className="inline-flex items-center gap-1.5 bg-white border border-[#F1E4E8] hover:border-[#C2456A] rounded-full px-3.5 py-1.5 font-bold text-sm shadow-xs transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 16 22" aria-hidden="true">
                <ellipse cx="8" cy="11" rx="6" ry="10" fill="#F4A3B4" />
              </svg>
              {totalPetals} petals
            </Link>

            <span className="inline-flex items-center gap-2 bg-white border border-[#F1E4E8] rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-xs">
              <span className="inline-flex gap-1">
                {[true, false, true, false, false, true, false].map((active, i) => (
                  <span
                    key={i}
                    className={`w-2 h-2 rounded-full ${active ? 'bg-[#E8738A]' : 'bg-[#EADDE4]'}`}
                  />
                ))}
              </span>
              <span>{streakDays} days this week</span>
            </span>

            <Link
              href="/dashboard/picker"
              title="Switch profile"
              className="w-11 h-11 rounded-full overflow-hidden hover:scale-105 transition-transform shrink-0"
            >
              <svg width="44" height="44" viewBox="0 0 80 80" aria-hidden="true">
                <circle cx="40" cy="40" r="40" fill="#F9D5D3" />
                <circle cx="40" cy="36" r="22" fill="#3D2C4A" />
                <circle cx="21" cy="20" r="8" fill="#3D2C4A" />
                <circle cx="59" cy="20" r="8" fill="#3D2C4A" />
                <circle cx="40" cy="42" r="16" fill="#D9A07E" />
                <circle cx="34" cy="42" r="2" fill="#3D2C4A" />
                <circle cx="46" cy="42" r="2" fill="#3D2C4A" />
                <path d="M35 49 Q40 53 45 49" stroke="#3D2C4A" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </Link>
          </div>

          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Her menu"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#F1E4E8] flex justify-around p-1.5 shadow-lg"
      >
        {navItems.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 text-[11px] py-1.5 px-2.5 rounded-xl transition-colors ${
                active ? 'font-bold bg-[#FDEFF0] text-[#A8365A]' : 'font-semibold text-[#3D2C4A]'
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/dashboard/picker"
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-[#3D2C4A] py-1.5 px-2.5 rounded-xl"
        >
          <Users size={18} />
          <span>Profiles</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 text-[11px] font-semibold text-[#6E5B7A] hover:text-[#A8365A] py-1.5 px-2.5 cursor-pointer transition-colors"
          aria-label="Log out"
        >
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </nav>
    </div>
  );
}

