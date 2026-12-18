'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Loader2, Mail, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  newsletterService,
  type NewsletterSubscriber,
} from '@/services/newsletter.service';
import { AdminConfirmDialog } from '@/features/admin/components/AdminConfirmDialog';
import { downloadCsv } from '@/features/admin/lib/csv-export';

export function NewsletterSubscribersPanel() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsletterSubscriber | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    newsletterService
      .getSubscribers()
      .then((data) => {
        if (active) setSubscribers(data);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load subscribers.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return subscribers;
    return subscribers.filter((subscriber) =>
      [subscriber.email, subscriber.name, subscriber.role].some((value) =>
        value?.toLowerCase().includes(query)
      )
    );
  }, [search, subscribers]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    try {
      await newsletterService.deleteSubscriber(deleteTarget.id);
      setSubscribers((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success('Subscriber removed.');
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : 'Could not remove subscriber.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Email', 'Name', 'Audience', 'Subscribed Date'],
      filteredSubscribers.map((s) => [
        s.email,
        s.name || '',
        s.role || '',
        new Date(s.createdAt).toISOString().slice(0, 10),
      ])
    );
    toast.success(`Exported ${filteredSubscribers.length} subscriber(s)`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search email, name, or audience..."
            aria-label="Search newsletter subscribers"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400"
          />
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
            <Users size={15} className="text-primary" />
            <span>{subscribers.length} subscribers</span>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSubscribers.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-50 cursor-pointer"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 size={28} className="animate-spin text-primary" />
            <span className="text-sm font-semibold">Loading subscribers…</span>
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="font-bold text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setRetryCount((count) => count + 1);
              }}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Email</th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Name</th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Audience</th>
                  <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Subscribed</th>
                  <th className="px-6 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubscribers.map((subscriber) => (
                  <tr key={subscriber.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <Mail size={15} className="text-primary" />
                        {subscriber.email}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-sm text-slate-600">{subscriber.name || '—'}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-600">{subscriber.role || '—'}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-600">
                      {new Date(subscriber.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(subscriber)}
                        disabled={deletingId === subscriber.id}
                        aria-label={`Remove ${subscriber.email}`}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 cursor-pointer"
                      >
                        {deletingId === subscriber.id
                          ? <Loader2 size={16} className="animate-spin" />
                          : <Trash2 size={16} />}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredSubscribers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center text-sm font-medium text-slate-500">
                      {subscribers.length === 0 ? 'No newsletter subscribers yet.' : 'No subscribers match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove subscriber?"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.email} from the newsletter list?`
            : ''
        }
        confirmLabel="Remove Subscriber"
        loading={Boolean(deletingId)}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
