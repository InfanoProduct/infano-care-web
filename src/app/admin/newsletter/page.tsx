'use client';

import { useEffect, useMemo, useState } from 'react';
import { Loader2, Mail, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  newsletterService,
  type NewsletterSubscriber,
} from '@/services/newsletter.service';

export default function NewsletterSubscribersPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    newsletterService.getSubscribers()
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
      [subscriber.email, subscriber.name, subscriber.role]
        .some((value) => value?.toLowerCase().includes(query))
    );
  }, [search, subscribers]);

  const handleDelete = async (subscriber: NewsletterSubscriber) => {
    if (!window.confirm(`Remove ${subscriber.email} from the newsletter list?`)) return;

    setDeletingId(subscriber.id);
    try {
      await newsletterService.deleteSubscriber(subscriber.id);
      setSubscribers((current) => current.filter((item) => item.id !== subscriber.id));
      toast.success('Subscriber removed.');
    } catch (deleteError) {
      toast.error(deleteError instanceof Error ? deleteError.message : 'Could not remove subscriber.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="admin-header flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Newsletter Subscribers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage people who signed up for email updates.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-primary/10 bg-white px-4 py-3 shadow-sm">
          <Users size={18} className="text-primary" />
          <span className="text-sm font-bold">{subscribers.length} subscribers</span>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search email, name, or audience..."
          aria-label="Search newsletter subscribers"
          className="w-full rounded-xl border border-border bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
        />
      </div>

      <div className="glass-card overflow-hidden rounded-2xl border-white/40 shadow-xl">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 size={30} className="animate-spin text-primary" />
            <span className="text-sm font-semibold">Loading subscribers…</span>
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="font-bold text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setRetryCount((count) => count + 1);
              }}
              className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-slate-50/60">
                  <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Email</th>
                  <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Name</th>
                  <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Audience</th>
                  <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Subscribed</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-white/40">
                {filteredSubscribers.map((subscriber) => (
                  <tr key={subscriber.id} className="group transition-colors hover:bg-primary/[0.02]">
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <Mail size={15} className="text-primary" />
                        {subscriber.email}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{subscriber.name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{subscriber.role || '—'}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(subscriber.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDelete(subscriber)}
                        disabled={deletingId === subscriber.id}
                        aria-label={`Remove ${subscriber.email}`}
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                      >
                        {deletingId === subscriber.id
                          ? <Loader2 size={17} className="animate-spin" />
                          : <Trash2 size={17} />}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredSubscribers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-sm font-medium text-muted-foreground">
                      {subscribers.length === 0 ? 'No newsletter subscribers yet.' : 'No subscribers match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
