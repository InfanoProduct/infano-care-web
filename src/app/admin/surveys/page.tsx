'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { surveyService, type AdminSurveyItem } from '@/services/survey.service';
import { BarChart3, Copy, Edit, ExternalLink, Plus, Trash2 } from 'lucide-react';

export default function AdminSurveysPage() {
  const [surveys, setSurveys] = useState<AdminSurveyItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await surveyService.adminList();
      setSurveys(data);
    } catch {
      toast.error('Failed to load surveys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (survey: AdminSurveyItem) => {
    try {
      await surveyService.adminUpdate(survey.id, { isActive: !survey.isActive });
      toast.success(survey.isActive ? 'Survey paused' : 'Survey activated');
      load();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (survey: AdminSurveyItem) => {
    if (!confirm(`Delete survey "${survey.title}" and all its responses?`)) return;
    try {
      await surveyService.adminDelete(survey.id);
      toast.success('Survey deleted');
      load();
    } catch {
      toast.error('Failed to delete survey');
    }
  };

  const copyChannelLink = (slug: string, code: string) => {
    const url = `${window.location.origin}/survey/${slug}?src=${code}`;
    navigator.clipboard.writeText(url);
    toast.success(`Copied ?src=${code} link`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Surveys & Research</h1>
          <p className="text-sm text-slate-500">
            Create, edit, and monitor public tap-through surveys, drop-off funnels, and age segments.
          </p>
        </div>
        <Link
          href="/admin/surveys/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E2240] text-white text-sm font-semibold hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> New Survey
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
          Loading surveys…
        </div>
      ) : surveys.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
          No surveys found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {surveys.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
                  <button
                    onClick={() => toggleActive(s)}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      s.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.isActive ? 'Active' : 'Draft'}
                  </button>
                  <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    /survey/{s.slug}
                  </span>
                </div>
                {s.subtitle && <p className="text-sm text-slate-600">{s.subtitle}</p>}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-slate-500">
                    Responses: <b className="text-slate-800">{s._count?.responses ?? 0}</b>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs text-slate-500">Share links:</span>
                  {['school', 'doctor', 'work', 'society', 'creator', 'friend'].map((code) => (
                    <button
                      key={code}
                      onClick={() => copyChannelLink(s.slug, code)}
                      className="inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
                    >
                      <Copy className="w-3 h-3" /> ?src={code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/survey/${s.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Preview
                </Link>
                <Link
                  href={`/admin/surveys/${s.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A8365A] text-white text-xs font-semibold hover:opacity-90"
                >
                  <BarChart3 className="w-3.5 h-3.5" /> Tracker
                </Link>
                <Link
                  href={`/admin/surveys/${s.id}/edit`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit
                </Link>
                <button
                  onClick={() => handleDelete(s)}
                  className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                  aria-label="Delete survey"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
