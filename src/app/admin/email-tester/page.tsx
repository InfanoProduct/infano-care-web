'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Eye, Loader2, Mail, Send, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface EmailTemplateItem {
  id: string;
  code: string;
  name: string;
  category: string;
  subject: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Orders: 'bg-amber-50 text-amber-800 border-amber-200',
  'Auth & Safety': 'bg-purple-50 text-purple-800 border-purple-200',
  Course: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Marketing: 'bg-rose-50 text-rose-800 border-rose-200',
  Support: 'bg-blue-50 text-blue-800 border-blue-200',
};

export default function AdminEmailTesterPage() {
  const [templates, setTemplates] = useState<EmailTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [recipient, setRecipient] = useState('umesh.tandon.51@gmail.com');
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({});

  const [preview, setPreview] = useState<{ name: string; subject: string; html: string } | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<EmailTemplateItem[]>('/admin/email-test/templates')
      .then((res) => setTemplates(Array.isArray(res) ? res : []))
      .catch(() => toast.error('Could not load email templates.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSend = async (tpl: EmailTemplateItem) => {
    const email = recipient.trim();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid recipient email.');
      return;
    }
    setSendingId(tpl.id);
    try {
      await apiClient.post('/admin/email-test', { template: tpl.id, to: email });
      setSentMap((prev) => ({ ...prev, [tpl.id]: true }));
      toast.success(`Sent "${tpl.name}" to ${email}`);
    } catch (err: any) {
      toast.error(err?.message || `Failed to send ${tpl.name}`);
    } finally {
      setSendingId(null);
    }
  };

  const handlePreview = async (tpl: EmailTemplateItem) => {
    setPreviewLoadingId(tpl.id);
    try {
      const res = await apiClient.get<{ id: string; subject: string; html: string }>(
        `/admin/email-test/preview?template=${encodeURIComponent(tpl.id)}`
      );
      setPreview({ name: tpl.name, subject: res.subject, html: res.html });
    } catch (err: any) {
      toast.error(err?.message || 'Could not load preview');
    } finally {
      setPreviewLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#0F172A] flex items-center gap-2.5">
            <Mail className="text-primary" size={24} />
            <span>Email Template Tester</span>
          </h1>
          <p className="text-xs font-bold text-[#64748B] mt-1">
            Preview or send each template one by one with dummy data to verify rendering in your inbox.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
            Send To
          </span>
          <input
            type="email"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="you@example.com"
            className="text-sm font-bold text-slate-800 bg-transparent focus:outline-none min-w-[240px]"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-500 gap-2 text-sm font-bold">
          <Loader2 size={20} className="animate-spin" />
          <span>Loading templates…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {templates.map((tpl) => {
            const isSending = sendingId === tpl.id;
            const isSent = Boolean(sentMap[tpl.id]);
            const isPreviewing = previewLoadingId === tpl.id;

            return (
              <div
                key={tpl.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-black text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">
                      {tpl.code}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        CATEGORY_COLORS[tpl.category] || 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {tpl.category}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-[#0F172A] leading-snug">{tpl.name}</h2>
                  <p className="text-xs font-medium text-slate-500 truncate">{tpl.subject}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handlePreview(tpl)}
                    disabled={isPreviewing}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer disabled:opacity-60"
                  >
                    {isPreviewing ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />}
                    <span>Preview</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSend(tpl)}
                    disabled={isSending}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60 transition-colors ${
                      isSent
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-primary hover:bg-primary/90 text-white'
                    }`}
                  >
                    {isSending ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : isSent ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Send size={14} />
                    )}
                    <span>{isSending ? 'Sending…' : isSent ? 'Sent · Resend' : 'Send Test'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* HTML Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-100">
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 truncate">{preview.name}</h3>
                <p className="text-xs font-medium text-slate-500 truncate">{preview.subject}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close preview"
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <iframe
              title={preview.name}
              srcDoc={preview.html}
              className="w-full flex-1 min-h-[580px] border-0 bg-[#F3EEEA]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
