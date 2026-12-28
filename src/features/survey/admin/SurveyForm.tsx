'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { surveyService, type AdminSurveyItem } from '@/services/survey.service';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

interface SurveyFormProps {
  initial?: AdminSurveyItem;
  mode: 'create' | 'edit';
}

const DEFAULT_CONFIG = {
  noticeVersion: 'pp-consent-v1',
  channels: [
    { code: 'school', label: 'School' },
    { code: 'doctor', label: 'Doctor / Clinic' },
    { code: 'work', label: 'Employer / GCC' },
    { code: 'society', label: 'Society / Academy' },
    { code: 'creator', label: 'Parent Creator' },
    { code: 'friend', label: 'Friend Share' },
  ],
  bands: [],
  questions: [],
};

export function SurveyForm({ initial, mode }: SurveyFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [subtitle, setSubtitle] = useState(initial?.subtitle || '');
  const [noticeVersion, setNoticeVersion] = useState(initial?.noticeVersion || 'pp-consent-v1');
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [configJson, setConfigJson] = useState(
    JSON.stringify(initial?.config || DEFAULT_CONFIG, null, 2)
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsedConfig: any;
    try {
      parsedConfig = JSON.parse(configJson);
    } catch {
      toast.error('Invalid JSON in Survey Configuration');
      return;
    }

    setSaving(true);
    try {
      if (mode === 'create') {
        const created = await surveyService.adminCreate({
          title: title.trim(),
          slug: slug.trim().toLowerCase(),
          subtitle: subtitle.trim() || null,
          noticeVersion: noticeVersion.trim() || 'pp-consent-v1',
          isActive,
          config: parsedConfig,
        });
        toast.success('Survey created');
        router.push(`/admin/surveys/${created.id}`);
      } else if (initial) {
        await surveyService.adminUpdate(initial.id, {
          title: title.trim(),
          slug: slug.trim().toLowerCase(),
          subtitle: subtitle.trim() || null,
          noticeVersion: noticeVersion.trim() || 'pp-consent-v1',
          isActive,
          config: parsedConfig,
        });
        toast.success('Survey updated');
        router.push('/admin/surveys');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save survey');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/surveys"
            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {mode === 'create' ? 'Create Survey' : `Edit: ${initial?.title}`}
            </h1>
            <p className="text-sm text-slate-500">
              Configure survey metadata, channels, age-band pricing, and question bank.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
            <input
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (mode === 'create' && !slug) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '')
                  );
                }
              }}
              placeholder="The Parent Pulse"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">URL Slug</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="parent-pulse"
              pattern="^[a-z0-9-]+$"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Subtitle / SEO Description</label>
            <input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Growing up is awkward. This survey isn't."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Consent Notice Version</label>
            <input
              value={noticeVersion}
              onChange={(e) => setNoticeVersion(e.target.value)}
              placeholder="pp-consent-v1"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="survey-active"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300"
          />
          <label htmlFor="survey-active" className="text-sm font-medium text-slate-700">
            Active (publicly accessible at /survey/{slug || 'slug'})
          </label>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Survey Config (Age Bands, Channels & Question Bank JSON)
          </label>
          <textarea
            rows={16}
            value={configJson}
            onChange={(e) => setConfigJson(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono bg-slate-50"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href="/admin/surveys"
            className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#2E2240] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving…' : mode === 'create' ? 'Create Survey' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
