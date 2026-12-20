'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, AlertTriangle, ArrowRight } from 'lucide-react';
import { DashboardStats } from '@/features/dashboard/components/DashboardStats';
import { SalesAndPnlSection } from '@/features/dashboard/components/SalesAndPnlSection';
import { SupportAndUsersSection } from '@/features/dashboard/components/SupportAndUsersSection';
import { RevenueOverview } from '@/features/dashboard/components/RevenueOverview';
import { DashboardCharts } from '@/features/dashboard/components/DashboardCharts';
import { RecentActivity } from '@/features/dashboard/components/RecentActivity';
import { DetailedFeeds } from '@/features/dashboard/components/DetailedFeeds';
import { useDashboardStats } from '@/features/dashboard/hooks/use-dashboard-data';

function toDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AdminDashboard() {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const { data, isLoading } = useDashboardStats(
    startDate || undefined,
    endDate || undefined
  );

  const handleClearDates = () => {
    setStartDate('');
    setEndDate('');
  };

  const applyPreset = (days: number | null) => {
    if (days === null) {
      handleClearDates();
      return;
    }
    const end = new Date();
    const start = new Date();
    if (days > 0) {
      start.setDate(end.getDate() - days);
    }
    setStartDate(toDateInput(start));
    setEndDate(toDateInput(end));
  };

  const activeTickets = data?.supportSummary?.totalActive ?? 0;
  const urgentTickets = data?.supportSummary?.urgent ?? 0;

  return (
    <div className="space-y-6 bg-[#F8F9FC] p-1 sm:p-2 min-h-screen">
      {/* Header & Date Controls */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F172A]">
            Dashboard Overview
          </h1>
          <p className="text-xs font-bold text-[#64748B] mt-1">
            Orders, sales, profit &amp; loss, users, and live support desk status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 bg-white px-4 py-2.5 border border-[#E2E8F0] rounded-2xl shadow-sm shrink-0">
          <div className="flex items-center gap-1 pr-2 border-r border-slate-100">
            {[
              { label: 'All', days: null },
              { label: 'Today', days: 0 },
              { label: '7D', days: 7 },
              { label: '30D', days: 30 },
              { label: '90D', days: 90 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.days)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                  preset.days === null && !startDate && !endDate
                    ? 'bg-primary text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-primary shrink-0" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:border-primary/50 bg-slate-50/50 cursor-pointer text-slate-700"
            />
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="End date"
            className="px-2.5 py-1 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none focus:border-primary/50 bg-slate-50/50 cursor-pointer text-slate-700"
          />

          {(startDate || endDate) && (
            <button
              type="button"
              onClick={handleClearDates}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold rounded-lg transition-all cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Live Support Alert Banner (only shown when tickets are open) */}
      {!isLoading && activeTickets > 0 && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 ${
            urgentTickets > 0
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} className="shrink-0" />
            <p className="text-xs sm:text-sm font-bold">
              You have <strong>{activeTickets}</strong> open support {activeTickets === 1 ? 'ticket' : 'tickets'}
              {urgentTickets > 0 ? (
                <>
                  {' '}including <strong>{urgentTickets}</strong> urgent/high priority.
                </>
              ) : (
                ' waiting in the Support Desk.'
              )}
            </p>
          </div>
          <Link
            href="/admin/support"
            className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 rounded-xl bg-white border border-current/20 hover:bg-white/80 transition-colors shrink-0 self-start sm:self-auto"
          >
            <span>Review Tickets</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      )}

      {/* 1. Top KPI Strip (Revenue, Orders, AOV, Members, Learners, Open Tickets) */}
      <DashboardStats startDate={startDate} endDate={endDate} />

      {/* 2. Orders Pipeline & Payment Split + Profit & Loss Summary */}
      <SalesAndPnlSection startDate={startDate} endDate={endDate} />

      {/* 3. Support Desk Queue + Users & Learners Snapshot */}
      <SupportAndUsersSection startDate={startDate} endDate={endDate} />

      {/* 4. Revenue Mix Donut & Growth Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          <RevenueOverview startDate={startDate} endDate={endDate} />
        </div>
        <div className="lg:col-span-2">
          <DashboardCharts startDate={startDate} endDate={endDate} />
        </div>
      </div>

      {/* 5. Recent Orders & Shortcuts */}
      <RecentActivity startDate={startDate} endDate={endDate} />

      {/* 6. Schools, Learning Programs, and Expert Bookings Feeds */}
      <DetailedFeeds startDate={startDate} endDate={endDate} />
    </div>
  );
}
