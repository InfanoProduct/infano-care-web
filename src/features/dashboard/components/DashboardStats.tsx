'use client';

import Link from 'next/link';
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Users,
  Sparkles,
  Headphones,
} from 'lucide-react';
import { useDashboardStats } from '../hooks/use-dashboard-data';

interface DashboardStatsProps {
  startDate?: string;
  endDate?: string;
}

export function DashboardStats({ startDate, endDate }: DashboardStatsProps) {
  const { data, isLoading } = useDashboardStats(startDate, endDate);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white border border-slate-100 p-5 rounded-2xl animate-pulse h-36" />
        ))}
      </div>
    );
  }

  const getBadgeStyles = (badgeStr: string) => {
    if (badgeStr.includes('↗')) {
      return 'bg-[#DCFCE7] text-[#15803D]';
    }
    if (badgeStr.includes('↘')) {
      return 'bg-[#FEE2E2] text-[#991B1B]';
    }
    return 'bg-[#F1F5F9] text-[#64748B]';
  };

  const openTickets = data?.supportSummary?.totalActive ?? 0;
  const urgentTickets = data?.supportSummary?.urgent ?? 0;

  const kpis = [
    {
      label: 'Total Revenue',
      value: `₹${Math.round(data?.totalRevenue ?? 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50 border border-emerald-100',
      badge: data?.growth ?? '- 0%',
      sub: 'Combined net revenue',
      href: '/admin/orders?tab=transactions',
    },
    {
      label: 'Total Orders',
      value: (data?.orderSummary?.total ?? data?.orders ?? 0).toLocaleString('en-IN'),
      icon: ShoppingBag,
      color: 'text-[#E11D48]',
      bg: 'bg-[#FFF1F2] border border-[#FFE4E6]',
      badge: data?.orderGrowth ?? '- 0%',
      sub: `${data?.orderSummary?.placed ?? 0} newly placed`,
      href: '/admin/orders',
    },
    {
      label: 'Avg Order Value',
      value: `₹${Math.round(data?.orderSummary?.avgOrderValue ?? 0).toLocaleString('en-IN')}`,
      icon: TrendingUp,
      color: 'text-purple-700',
      bg: 'bg-purple-50 border border-purple-100',
      badge: `${data?.orderSummary?.onlineCount ?? 0} online`,
      sub: `${data?.orderSummary?.codCount ?? 0} COD orders`,
      href: '/admin/orders',
    },
    {
      label: 'Total Members',
      value: (data?.userSummary?.total ?? data?.totalMembers ?? 0).toLocaleString('en-IN'),
      icon: Users,
      color: 'text-[#4F46E5]',
      bg: 'bg-[#EEF2FF] border border-[#E0E7FF]',
      badge: data?.memberGrowth ?? '- 0%',
      sub: `+${data?.userSummary?.newInPeriod ?? 0} in period`,
      href: '/admin/users',
    },
    {
      label: 'Learner Profiles',
      value: (data?.userSummary?.learners ?? 0).toLocaleString('en-IN'),
      icon: Sparkles,
      color: 'text-[#EA580C]',
      bg: 'bg-[#FFF7ED] border border-[#FFEDD5]',
      badge: `${data?.userSummary?.active ?? 0} active`,
      sub: 'Child profiles on platform',
      href: '/admin/users',
    },
    {
      label: 'Open Tickets',
      value: openTickets.toLocaleString('en-IN'),
      icon: Headphones,
      color: openTickets > 0 ? 'text-rose-600' : 'text-emerald-600',
      bg: openTickets > 0 ? 'bg-rose-50 border border-rose-200' : 'bg-emerald-50 border border-emerald-100',
      badge: urgentTickets > 0 ? `${urgentTickets} urgent` : openTickets === 0 ? 'Clear' : 'Active',
      sub: 'Live Support Desk queue',
      href: '/admin/support',
      highlight: openTickets > 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {kpis.map((kpi) => (
        <Link key={kpi.label} href={kpi.href} className="block group">
          <div
            className={`bg-white border p-5 rounded-3xl transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between h-full min-h-[152px] ${
              kpi.highlight ? 'border-rose-200 ring-1 ring-rose-100' : 'border-[#E2E8F0]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className={`w-10 h-10 ${kpi.bg} rounded-2xl flex items-center justify-center shrink-0`}>
                <kpi.icon className={kpi.color} size={20} />
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                  kpi.highlight
                    ? 'bg-rose-100 text-rose-700'
                    : getBadgeStyles(kpi.badge)
                }`}
              >
                {kpi.badge}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold text-[#64748B]">{kpi.label}</p>
              <p className="text-2xl font-black text-[#0F172A] mt-0.5 tracking-tight">
                {kpi.value}
              </p>
              <p className="text-[10px] text-[#94A3B8] font-bold mt-1">{kpi.sub}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
