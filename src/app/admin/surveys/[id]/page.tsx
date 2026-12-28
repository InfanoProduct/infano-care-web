'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { surveyService, type SurveyAnalytics } from '@/services/survey.service';
import { useAuthStore } from '@/store/auth-store';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4005/api';

export default function SurveyTrackerPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuthStore((s) => s.token);

  const [band, setBand] = useState('all');
  const [channel, setChannel] = useState('all');
  const [data, setData] = useState<SurveyAnalytics | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await surveyService.adminAnalytics(id, { band, channel });
      setData(res);
      if (res.latestResponses.length > 0 && !selectedId) {
        setSelectedId(res.latestResponses[0].id);
      }
    } catch {
      toast.error('Failed to load survey analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id, band, channel]);

  const handleExport = async (type: 'answers' | 'calls') => {
    try {
      const res = await fetch(`${API_BASE}/surveys/admin/${id}/export?type=${type}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `survey-${type}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${type} CSV`);
    } catch {
      toast.error('Export failed');
    }
  };

  const handleDeleteResponse = async (responseId: string) => {
    if (!confirm('Delete this response and its contact details?')) return;
    try {
      await surveyService.adminDeleteResponse(responseId);
      toast.success('Response deleted');
      setSelectedId(null);
      load();
    } catch {
      toast.error('Failed to delete response');
    }
  };

  const selected = data?.latestResponses.find((r) => r.id === selectedId) || data?.latestResponses[0] || null;

  return (
    <div className="min-h-screen" style={{ background: '#F7F3F0', color: '#2E2240' }}>
      {/* Header matching S2 SurveyAdmin */}
      <header style={{ background: '#2E2240', color: '#FFFFFF' }}>
        <div className="max-w-[1320px] mx-auto px-6 py-[18px] flex flex-wrap gap-4 items-center justify-between">
          <div>
            <div className="text-[12px] font-extrabold tracking-[.16em] text-[#FFD37A]">
              INFANO RESEARCH · LIVE TRACKER
            </div>
            <h1 className="mt-[2px] text-[30px] leading-[1.1] font-extrabold">
              {data?.survey.title || 'Survey Tracker'}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/surveys/${id}/edit`}
              className="min-h-[44px] px-4 py-2 rounded-full border border-white/30 text-white font-bold text-[14px] inline-flex items-center"
            >
              Edit Survey
            </Link>
            <button
              onClick={() => handleExport('answers')}
              className="min-h-[44px] px-4 py-2 rounded-full border-0 bg-[#FFD37A] text-[#2E2240] font-extrabold text-[14px]"
            >
              Export answers (CSV)
            </button>
            <button
              onClick={() => handleExport('calls')}
              className="min-h-[44px] px-4 py-2 rounded-full border-2 border-white/40 bg-transparent text-white font-extrabold text-[14px]"
            >
              Export call list
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-6 pt-5 pb-14 flex flex-col gap-[18px]">
        {/* Filter bar */}
        <div className="flex flex-wrap gap-[10px] items-center">
          <div role="tablist" aria-label="Her age" className="flex flex-wrap gap-1 bg-white rounded-full p-1">
            {[
              { id: 'all', label: 'All ages' },
              { id: '8', label: 'Age 8' },
              { id: '9', label: 'Age 9' },
              { id: '10', label: 'Age 10' },
              { id: '11-12', label: 'Age 11–12' },
            ].map((t) => {
              const on = band === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setBand(t.id)}
                  className="min-h-[40px] px-4 py-1.5 rounded-full border-0 font-extrabold text-[14px]"
                  style={{ background: on ? '#2E2240' : 'transparent', color: on ? '#FFFFFF' : '#2E2240' }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-2 text-[14px] font-bold">
            Channel
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="min-h-[44px] rounded-[12px] border-[1.5px] border-[#E3D6DF] px-[10px] py-[6px] text-[14px] bg-white"
            >
              <option value="all">All channels</option>
              {(data?.channels || []).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} (?src={c.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading && !data ? (
          <div className="bg-white rounded-[22px] p-8 text-center text-[#6B5A78]">Loading analytics…</div>
        ) : data ? (
          <>
            {/* KPIs */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: 'Started', value: data.kpis.started, sub: 'Opened survey' },
                { label: 'Completed', value: data.kpis.completed, sub: 'Finished all steps' },
                { label: 'Completion rate', value: `${data.kpis.completionRate}%`, sub: 'Started → Done' },
                { label: 'Opted for call', value: data.kpis.callOptIns, sub: '20-min interview' },
                { label: 'Median time', value: `${data.kpis.medianTimeMin}m`, sub: 'Start to finish' },
              ].map((k) => (
                <div key={k.label} className="bg-white rounded-[20px] px-[18px] py-4">
                  <div className="text-[13px] font-bold text-[#6B5A78]">{k.label}</div>
                  <div className="font-extrabold text-[34px] leading-[1.1]">{k.value}</div>
                  <div className="text-[13px] text-[#6B5A78]">{k.sub}</div>
                </div>
              ))}
            </section>

            {/* Funnel & Channels */}
            <div className="flex flex-wrap gap-[18px] items-stretch">
              <section className="flex-[1_1_520px] min-w-0 bg-white rounded-[22px] px-5 py-[18px]">
                <h2 className="m-0 text-[19px] font-bold">Where parents drop off</h2>
                <div className="flex flex-col gap-[6px] mt-3">
                  {data.funnel.map((f) => (
                    <div key={f.step} className="grid grid-cols-[150px_minmax(0,1fr)_96px] gap-[10px] items-center text-[13.5px]">
                      <span className="font-bold truncate">{f.label}</span>
                      <span className="h-[18px] rounded-[6px] bg-[#F4EEF2] overflow-hidden">
                        <span
                          className="block h-full rounded-[6px]"
                          style={{ width: `${f.widthPct}%`, background: '#5A4385' }}
                        />
                      </span>
                      <span className="text-right tabular-nums">
                        <b>{f.count}</b>{' '}
                        {f.lost > 0 && <span className="text-[#B23A3A]">-{f.lost}</span>}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="flex-[1_1_420px] min-w-0 bg-white rounded-[22px] px-5 py-[18px]">
                <h2 className="m-0 mb-2 text-[19px] font-bold">Channels</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-[12px] uppercase tracking-[.08em] text-[#6B5A78] border-b border-[#EADFE6]">
                        <th className="py-2 text-left">Channel</th>
                        <th className="py-2 text-left">Link code</th>
                        <th className="py-2 text-right">Started</th>
                        <th className="py-2 text-right">Done</th>
                        <th className="py-2 text-right">Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.channels.map((r) => (
                        <tr key={r.code} className="border-b border-[#F1E9EE] text-[14px]">
                          <td className="py-2 font-bold">{r.label}</td>
                          <td className="py-2 font-mono text-[13px]">?src={r.code}</td>
                          <td className="py-2 text-right">{r.started}</td>
                          <td className="py-2 text-right">{r.done}</td>
                          <td className="py-2 text-right font-extrabold text-[#2F8F6B]">{r.rate}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* Age Segments */}
            <section>
              <h2 className="mt-1 mb-[10px] text-[21px] font-bold">By her age</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[14px]">
                {data.segments.map((g) => (
                  <div
                    key={g.id}
                    className="bg-white rounded-[22px] px-[18px] py-4"
                    style={{ borderTop: `6px solid ${g.color}` }}
                  >
                    <div className="flex justify-between items-baseline">
                      <b className="text-[20px]" style={{ color: g.color }}>{g.name}</b>
                      <span className="text-[13px] text-[#6B5A78]">age {g.age} · {g.n} done</span>
                    </div>
                    <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78] mt-[10px]">MOST TICKED PROBLEM</div>
                    <div className="text-[14px] font-bold leading-[1.35]">
                      {g.topProb} <span className="text-[#6B5A78] font-semibold">({g.topPct})</span>
                    </div>
                    <div className="flex gap-4 mt-[10px]">
                      <div>
                        <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78]">READINESS</div>
                        <div className="font-extrabold text-[24px]">
                          {g.ready}<span className="text-[14px] text-[#6B5A78]"> / 5</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78]">MEDIAN MAX PAY</div>
                        <div className="font-extrabold text-[24px]">{g.maxPay}</div>
                      </div>
                    </div>

                    <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78] mt-[10px]">PLAN THEY’D PICK</div>
                    <div className="flex h-[22px] rounded-[8px] overflow-hidden mt-1">
                      {g.tiers.map((t) => (
                        <span key={t.label} title={`${t.label} ${t.pct}`} style={{ width: t.pct, background: t.color }} />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-[6px] text-[12.5px]">
                      {g.tiers.map((t) => (
                        <span key={t.label} className="inline-flex items-center gap-[5px]">
                          <span className="w-[10px] h-[10px] rounded-[3px]" style={{ background: t.color }} />
                          {t.label} {t.pct}
                        </span>
                      ))}
                    </div>

                    <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78] mt-[10px]">“ESSENTIALS FEELS…”</div>
                    <div className="flex h-[22px] rounded-[8px] overflow-hidden mt-1">
                      {g.feels.map((t) => (
                        <span key={t.label} title={`${t.label} ${t.pct}`} style={{ width: t.pct, background: t.color }} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Latest Responses & Detail */}
            <div className="flex flex-wrap gap-[18px] items-start">
              <section className="flex-[999_1_640px] min-w-0 bg-white rounded-[22px] px-5 py-[18px]">
                <h2 className="m-0 mb-2 text-[19px] font-bold">
                  Latest responses <span className="text-[13px] text-[#6B5A78] font-semibold">· tap a row</span>
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-[12px] uppercase tracking-[.08em] text-[#6B5A78] border-b border-[#EADFE6]">
                        <th className="py-2 text-left">Response</th>
                        <th className="py-2 text-left">Channel</th>
                        <th className="py-2 text-left">Age</th>
                        <th className="py-2 text-left">Plan</th>
                        <th className="py-2 text-left">Feels</th>
                        <th className="py-2 text-right">Max pay</th>
                        <th className="py-2 text-left">Status</th>
                        <th className="py-2 text-left">Call</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.latestResponses.map((r) => (
                        <tr
                          key={r.id}
                          onClick={() => setSelectedId(r.id)}
                          className="border-b border-[#F1E9EE] text-[14px] cursor-pointer"
                          style={{ background: selected?.id === r.id ? '#FFF6EC' : 'transparent' }}
                        >
                          <td className="py-2 font-mono font-bold">{r.responseCode}</td>
                          <td className="py-2">{r.channel}</td>
                          <td className="py-2">{r.ageBand}</td>
                          <td className="py-2">{r.tier}</td>
                          <td className="py-2">{r.feel}</td>
                          <td className="py-2 text-right">{r.maxPay}</td>
                          <td className="py-2">
                            <span
                              className="rounded-full px-[10px] py-[2px] text-[12.5px] font-extrabold"
                              style={{
                                background: r.isCompleted ? '#EAF6EC' : '#F4EEF2',
                                color: r.isCompleted ? '#2F6B3B' : '#6B5A78',
                              }}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="py-2">{r.callOptIn ? 'Yes' : 'No'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {selected && (
                <aside className="flex-[1_1_340px] min-w-0 bg-white rounded-[22px] px-5 py-[18px]">
                  <div className="font-mono font-bold text-[18px]">{selected.responseCode}</div>
                  <div className="text-[13px] text-[#6B5A78]">
                    {selected.channel} · age {selected.ageBand} · {selected.status}
                  </div>
                  <div className="flex flex-col gap-2 mt-3">
                    {selected.answers.map((a) => (
                      <div key={a.questionId} className="rounded-[12px] bg-[#FBF7F4] px-3 py-2">
                        <div className="text-[12px] font-extrabold text-[#6B5A78]">{a.questionId}</div>
                        <div className="text-[14px] font-semibold break-words">
                          {typeof a.value === 'object' ? JSON.stringify(a.value) : String(a.value)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="text-[12px] font-extrabold tracking-[.1em] text-[#6B5A78] mt-[14px]">CONSENT RECORD</div>
                  {selected.consents.map((c) => (
                    <div key={c.type} className="flex justify-between gap-2 text-[13.5px] py-1 border-b border-[#F1E9EE]">
                      <span className="capitalize">{c.type}</span>
                      <b style={{ color: c.granted ? '#2F6B3B' : '#B23A3A' }}>{c.granted ? 'Yes' : 'No'}</b>
                    </div>
                  ))}
                  <div className="text-[12.5px] text-[#6B5A78] mt-2">
                    Notice version {selected.noticeVersion} · contact details, if any, are encrypted in a separate table.
                  </div>
                  <button
                    onClick={() => handleDeleteResponse(selected.id)}
                    className="mt-3 min-h-[44px] w-full rounded-full border-2 border-[#B23A3A] bg-white text-[#B23A3A] font-extrabold text-[14px]"
                  >
                    Delete this response
                  </button>
                </aside>
              )}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
