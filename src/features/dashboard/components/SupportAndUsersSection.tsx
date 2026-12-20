'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Users,
  UserPlus,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { useDashboardStats } from '../hooks/use-dashboard-data';

interface SupportAndUsersSectionProps {
  startDate?: string;
  endDate?: string;
}

const priorityBadge = (priority: string) => {
  const p = (priority || '').toUpperCase();
  if (p === 'URGENT') return 'bg-rose-100 text-rose-700 border-rose-200';
  if (p === 'HIGH') return 'bg-amber-100 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

const statusBadge = (status: string) => {
  const s = (status || '').toUpperCase();
  if (s === 'OPEN') return 'bg-rose-50 text-rose-700';
  if (s === 'IN_PROGRESS') return 'bg-blue-50 text-blue-700';
  if (s === 'WAITING_ON_CUSTOMER') return 'bg-amber-50 text-amber-700';
  return 'bg-slate-100 text-slate-600';
};

export function SupportAndUsersSection({ startDate, endDate }: SupportAndUsersSectionProps) {
  const { data, isLoading } = useDashboardStats(startDate, endDate);

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-[2rem] h-72 animate-pulse" />
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-[2rem] h-72 animate-pulse" />
      </div>
    );
  }

  const support = data.supportSummary;
  const users = data.userSummary;
  const totalActiveTickets = support?.totalActive ?? 0;
  const recentTickets = support?.recentOpenTickets ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Support Desk Queue */}
      <div className="lg:col-span-7 bg-white border border-[#E2E8F0] p-6 sm:p-8 rounded-[2rem] flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-[#0F172A] tracking-tight flex items-center gap-2">
              <Headphones size={19} className={totalActiveTickets > 0 ? 'text-rose-600' : 'text-emerald-600'} />
              <span>Support Desk Queue</span>
              {totalActiveTickets > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-rose-600 text-white">
                  {totalActiveTickets} open
                </span>
              )}
            </h3>
            <p className="text-xs font-bold text-[#64748B] mt-0.5">
              Live ticket queue (not filtered by date range)
            </p>
          </div>
          <Link
            href="/admin/support"
            className="text-xs font-black text-[#4F46E5] flex items-center gap-1 hover:underline shrink-0"
          >
            <span>Open Support Desk</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Summary Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Link
            href="/admin/support?status=OPEN"
            className="rounded-xl border border-rose-100 bg-rose-50/70 px-3.5 py-2.5 hover:bg-rose-50 transition-colors"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Open</p>
            <p className="text-xl font-black text-rose-700">{support?.open ?? 0}</p>
          </Link>
          <Link
            href="/admin/support?status=IN_PROGRESS"
            className="rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 hover:bg-blue-50 transition-colors"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">In Progress</p>
            <p className="text-xl font-black text-blue-700">{support?.inProgress ?? 0}</p>
          </Link>
          <Link
            href="/admin/support?priority=URGENT"
            className="rounded-xl border border-amber-100 bg-amber-50/70 px-3.5 py-2.5 hover:bg-amber-50 transition-colors"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
              <AlertTriangle size={11} />
              <span>Urgent / High</span>
            </p>
            <p className="text-xl font-black text-amber-800">{support?.urgent ?? 0}</p>
          </Link>
          <Link
            href="/admin/support?tab=REFUND_REQUEST"
            className="rounded-xl border border-purple-100 bg-purple-50/70 px-3.5 py-2.5 hover:bg-purple-50 transition-colors"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Refunds</p>
            <p className="text-xl font-black text-purple-700">{support?.refunds ?? 0}</p>
          </Link>
        </div>

        {/* Recent Open Tickets */}
        {recentTickets.length === 0 ? (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6 flex items-center justify-center gap-3 text-emerald-700">
            <CheckCircle2 size={20} />
            <div>
              <p className="text-sm font-black">All caught up!</p>
              <p className="text-xs font-bold opacity-80">There are no open support tickets right now.</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] border-t border-[#F1F5F9]">
            {recentTickets.map((t) => (
              <Link
                key={t.id}
                href="/admin/support"
                className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-black text-[#4F46E5]">{t.ticketCode}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${priorityBadge(t.priority)}`}>
                      {t.priority}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${statusBadge(t.status)}`}>
                      {t.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#0F172A] truncate mt-1">{t.subject}</p>
                  <p className="text-[10px] font-bold text-[#64748B] truncate">
                    {t.customerName || t.customerEmail || 'Customer'}
                    {t.orderCode ? ` · Order ${t.orderCode}` : ''}
                  </p>
                </div>
                <ArrowRight size={14} className="text-slate-400 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Right: User Snapshot */}
      <div className="lg:col-span-5 bg-white border border-[#E2E8F0] p-6 sm:p-8 rounded-[2rem] flex flex-col justify-between gap-5">
        <div>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-lg font-black text-[#0F172A] tracking-tight flex items-center gap-2">
                <Users size={19} className="text-[#4F46E5]" />
                <span>Users &amp; Learners</span>
              </h3>
              <p className="text-xs font-bold text-[#64748B] mt-0.5">
                Community accounts &amp; growth
              </p>
            </div>
            <Link
              href="/admin/users"
              className="text-xs font-black text-[#4F46E5] flex items-center gap-1 hover:underline shrink-0"
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#E0E7FF] bg-[#EEF2FF]/70 p-4">
              <div className="flex items-center justify-between text-[#4F46E5]">
                <span className="text-[10px] font-black uppercase tracking-wider">Total Members</span>
                <Users size={15} />
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-1.5">
                {users?.total ?? data.totalMembers}
              </p>
              <p className="text-[10px] font-bold text-[#64748B] mt-0.5">
                {data.memberGrowth} vs prev period
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-[10px] font-black uppercase tracking-wider">New Signups</span>
                <UserPlus size={15} />
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-1.5">
                {users?.newInPeriod ?? 0}
              </p>
              <p className="text-[10px] font-bold text-[#64748B] mt-0.5">
                In selected period
              </p>
            </div>

            <div className="rounded-2xl border border-purple-100 bg-purple-50/60 p-4">
              <div className="flex items-center justify-between text-purple-700">
                <span className="text-[10px] font-black uppercase tracking-wider">Learners</span>
                <Sparkles size={15} />
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-1.5">
                {users?.learners ?? 0}
              </p>
              <p className="text-[10px] font-bold text-[#64748B] mt-0.5">
                Child profiles created
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center justify-between text-slate-600">
                <span className="text-[10px] font-black uppercase tracking-wider">Active Accounts</span>
                <UserCheck size={15} />
              </div>
              <p className="text-2xl font-black text-[#0F172A] mt-1.5">
                {users?.active ?? data.totalMembers}
              </p>
              <p className="text-[10px] font-bold text-[#64748B] mt-0.5">
                Currently enabled
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
          <span className="font-bold text-[#64748B]">
            Parents / Guardians: <strong className="text-[#0F172A]">{users?.parents ?? 0}</strong>
          </span>
          <span className="font-bold text-[#64748B]">
            Teens: <strong className="text-[#0F172A]">{users?.teens ?? 0}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
