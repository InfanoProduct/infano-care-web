"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Lock, User } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";

interface ParentSpaceSubHeaderProps {
  showPinBadge?: boolean;
  showSwitchProfile?: boolean;
}

export function ParentSpaceSubHeader({
  showPinBadge = false,
  showSwitchProfile = true,
}: ParentSpaceSubHeaderProps) {
  const pathname = usePathname();
  const { user, learners } = useAuthStore();
  const displayName = user?.profile?.displayName;
  const hasLearners = Array.isArray(learners) && learners.length > 0;

  const navItems = [
    { href: "/dashboard/parent", label: "Overview", exact: true },
    { href: "/dashboard/orders", label: "Orders" },
    { href: "/dashboard/settings", label: "Settings" },
    { href: "/dashboard/help", label: "Help" },
  ];

  return (
    <header className="bg-white border-b border-[#F1E4E8] sticky top-0 z-20">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/parent"
            className="relative h-11 sm:h-13 w-36 sm:w-44 block shrink-0 hover:opacity-90 transition-opacity"
          >
            <Image
              src="/logo/infano-logo-for-light-bg.png"
              alt="Infano"
              fill
              sizes="(max-width: 640px) 144px, 176px"
              className="object-contain object-left"
              priority
            />
          </Link>
          <span className="font-bold text-[17px] sm:text-[19px] text-[#3D2C4A] border-l border-[#F1E4E8] pl-3">
            Parent space
          </span>
          {showPinBadge && (
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-[#5A4385] bg-[#F1ECFA] rounded-full px-2.5 py-0.5">
              <Lock size={12} className="stroke-[2.5]" />
              PIN protected
            </span>
          )}
        </div>

        <nav
          aria-label="Parent menu"
          className="flex flex-wrap items-center gap-1.5 text-[14px] sm:text-[15px] font-semibold"
        >
          {navItems.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`min-h-[38px] px-3.5 inline-flex items-center rounded-full transition-colors ${
                  active
                    ? "bg-[#3D2C4A] text-white"
                    : "text-[#3D2C4A] hover:bg-[#FFFAF6]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {showSwitchProfile && hasLearners && (
            <Link
              href="/dashboard/picker"
              className="min-h-[38px] px-3.5 inline-flex items-center rounded-full border border-[#E9DDE6] bg-[#FFFAF6] hover:bg-[#F6F0FC] text-[#3D2C4A] text-xs sm:text-sm font-bold transition-colors"
            >
              Switch profile
            </Link>
          )}

          <Link
            href="/dashboard/settings"
            title={displayName ? `${displayName} · Profile & Settings` : "Profile & Settings"}
            aria-label="Parent profile"
            className="ml-1 w-9 h-9 rounded-full bg-[#F6F0FC] border border-[#DFD2F2] text-[#5A4385] hover:bg-[#ECE2FA] flex items-center justify-center font-bold text-sm shrink-0 transition-colors"
          >
            {displayName ? displayName.trim().charAt(0).toUpperCase() : <User size={17} />}
          </Link>
        </nav>
      </div>
    </header>
  );
}
