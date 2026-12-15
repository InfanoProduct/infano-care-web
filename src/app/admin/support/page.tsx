'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import {
  SupportService,
  type SupportPriority,
  type SupportStatus,
  type SupportTicket,
} from '@/services/support.service';

const QUEUE_TABS = [
  { id: 'ALL', label: 'All Tickets' },
  { id: 'DIGITAL', label: 'Digital Products', filterType: 'productCategory' as const },
  { id: 'PHYSICAL', label: 'Physical Products', filterType: 'productCategory' as const },
  { id: 'REFUND', label: 'Refunds', filterType: 'source' as const },
  { id: 'CONTACT_FORM', label: 'Contact Problems', filterType: 'source' as const },
  { id: 'LANDING_ENQUIRY', label: 'Landing Enquiries', filterType: 'source' as const },
];

const STATUS_BADGE: Record<SupportStatus, string> = {
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  WAITING_ON_CUSTOMER: 'bg-rose-50 text-rose-800 border-rose-200',
  RESOLVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PRIORITY_BADGE: Record<SupportPriority, string> = {
  URGENT: 'bg-red-100 text-red-800 border-red-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  NORMAL: 'bg-slate-100 text-slate-700 border-slate-200',
  LOW: 'bg-slate-50 text-slate-500 border-slate-200',
};

const CANNED_REPLIES = [
  'We have verified your payment and refreshed your digital access. Please sign out and log back in to see your course/eBook unlocked.',
  'Thank you for reaching out! Our logistics team has escalated your parcel tracking and will share an update within 24 hours.',
  'Your refund request has been approved and initiated. The amount will reflect in your original payment method within 5–7 working days.',
  'Thank you for your enquiry! Our team will reach out to you on your registered phone/email shortly.',
];

export default function AdminSupportConsolePage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [restricted,setRestricted] = useState(false);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [counts, setCounts] = useState({
    open: 0,
    urgent: 0,
    digital: 0,
    physical: 0,
    enquiries: 0,
    refunds: 0,
  });
  const [loadingList, setLoadingList] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<{
    ticket: SupportTicket;
    context: { order?: any; enquiry?: any; refundRequest?: any; issueReport?: any };
  } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [replyBody, setReplyBody] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [updatingMeta, setUpdatingMeta] = useState(false);

  const fetchTickets = async () => {
    setLoadingList(true);
    try {
      const tabDef = QUEUE_TABS.find((t) => t.id === activeTab);
      const res = await SupportService.adminListTickets({
        queue:restricted?"safeguarding":undefined,
        source: tabDef?.filterType === 'source' ? tabDef.id : undefined,
        productCategory: tabDef?.filterType === 'productCategory' ? tabDef.id : undefined,
        status: statusFilter,
        priority: priorityFilter,
        search,
      });
      setTickets(res.tickets);
      setCounts(res.counts);
      if (res.tickets.length > 0 && !selectedId) {
        setSelectedId(res.tickets[0].id);
      }
    } catch (err: any) {
      setTickets([]);
      toast.error(err?.message || 'Failed to load support tickets');
    } finally {
      setLoadingList(false);
    }
  };

  const fetchDetail = async (id: string) => {
    setLoadingDetail(true);
    try {
      const res = await SupportService.adminGetTicketDetail(id);
      setDetail(res);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load ticket details');
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, statusFilter, priorityFilter, restricted]);

  useEffect(() => {
    if (selectedId) {
      fetchDetail(selectedId);
    } else {
      setDetail(null);
    }
  }, [selectedId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail?.ticket || !replyBody.trim()) return;
    setSendingMessage(true);
    try {
      await SupportService.adminAddMessage(detail.ticket.id, replyBody.trim(), isInternalNote);
      setReplyBody('');
      toast.success(isInternalNote ? 'Internal note added' : 'Reply sent to customer');
      await Promise.all([fetchDetail(detail.ticket.id), fetchTickets()]);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleUpdateTicket = async (patch: { status?: SupportStatus; priority?: SupportPriority; acknowledge?:true; assignedToId?:string|null }) => {
    if (!detail?.ticket) return;
    setUpdatingMeta(true);
    try {
      await SupportService.adminUpdateTicket(detail.ticket.id, patch);
      toast.success('Ticket updated');
      await Promise.all([fetchDetail(detail.ticket.id), fetchTickets()]);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update ticket');
    } finally {
      setUpdatingMeta(false);
    }
  };

  const activeTicket = detail?.ticket;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <Headphones className="text-primary" size={24} />
            Support &amp; Enquiries Console
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage Digital &amp; Physical product issues, refunds, contact problems, and landing page enquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await SupportService.adminAutoClose();
                toast.success(`Auto-closed ${res.closedCount} stale ticket(s)`);
                fetchTickets();
              } catch (err: any) {
                toast.error(err?.message || 'Failed to auto-close stale tickets');
              }
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Clock size={14} />
            Close resolved general tickets
          </button>
          <button
            type="button"
            onClick={() => {
              fetchTickets();
              if (selectedId) fetchDetail(selectedId);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Open / Active', val: counts.open, color: 'text-amber-700 bg-amber-50 border-amber-200' },
          { label: 'Urgent', val: counts.urgent, color: 'text-red-700 bg-red-50 border-red-200' },
          { label: 'Digital Products', val: counts.digital, color: 'text-purple-700 bg-purple-50 border-purple-200' },
          { label: 'Physical Orders', val: counts.physical, color: 'text-blue-700 bg-blue-50 border-blue-200' },
          { label: 'Refunds', val: counts.refunds, color: 'text-rose-700 bg-rose-50 border-rose-200' },
          { label: 'Landing Leads', val: counts.enquiries, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
        ].map((kpi) => (
          <div key={kpi.label} className={`rounded-xl border px-3.5 py-2.5 ${kpi.color}`}>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">{kpi.label}</div>
            <div className="text-xl font-extrabold mt-0.5">{kpi.val}</div>
          </div>
        ))}
      </div>

      {/* Queue Tabs + Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {QUEUE_TABS.map((tab) => {
            const on = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedId(null);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  on
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto_auto] gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchTickets();
            }}
            className="relative"
          >
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search TKT-..., INF-..., INV-..., PRD-..., customer name, email or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-400"
            />
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="WAITING_ON_CUSTOMER">Waiting on Customer</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium bg-white"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="NORMAL">Normal</option>
            <option value="LOW">Low</option>
          </select>

          <button
            type="button"
            onClick={fetchTickets}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold cursor-pointer"
          >
            Filter
          </button>
        </div>
      </div>

      {/* 3-Column Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-12 flex gap-3">
          <button type="button" className="rounded border px-3 py-2 text-sm" aria-pressed={restricted}
            onClick={()=>{setDetail(null);setSelectedId(null);setTickets([]);setRestricted(value=>!value);}}>
            {restricted ? "Switch to general support" : "Open restricted safeguarding queue"}
          </button>
        </div>
        {/* Left: Ticket Queue */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Queue ({tickets.length})</span>
          </div>

          <div className="max-h-[680px] overflow-y-auto divide-y divide-slate-100">
            {loadingList ? (
              <div className="p-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                Loading tickets...
              </div>
            ) : tickets.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No tickets match the current filters.
              </div>
            ) : (
              tickets.map((t) => {
                const selected = t.id === selectedId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={`w-full text-left p-3.5 cursor-pointer transition-colors ${
                      selected ? 'bg-slate-50 border-l-4 border-l-slate-900' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-bold text-slate-900">{t.ticketCode}</span>
                      <span className={`px-2 py-0.5 rounded-full border font-bold ${PRIORITY_BADGE[t.priority]}`}>
                        {t.priority}
                      </span>
                    </div>
                    <div className="mt-1 font-bold text-sm text-slate-900 line-clamp-1">
                      {t.subject}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span className={`px-2 py-0.5 rounded-full border font-semibold ${STATUS_BADGE[t.status]}`}>
                        {t.status.replace(/_/g, ' ')}
                      </span>
                      {t.productCategory !== 'GENERAL' && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                          {t.productCategory}
                        </span>
                      )}
                      {t.orderCode && (
                        <span className="font-mono text-slate-700">{t.orderCode}</span>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="truncate">{t.customerName || t.customerEmail || t.customerPhone || 'Guest'}</span>
                      <span>{new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Conversation Thread */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[560px]">
          {!activeTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageSquare size={32} className="mb-2 opacity-60" />
              <p className="text-sm font-medium">Select a ticket from the queue to view conversation and context.</p>
            </div>
          ) : loadingDetail ? (
            <div className="flex-1 flex items-center justify-center text-slate-500 gap-2 text-sm">
              <Loader2 size={16} className="animate-spin" />
              Loading conversation...
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 border-b p-3 text-xs">
                <button type="button" className="rounded border px-2 py-1" disabled={updatingMeta || !!activeTicket.acknowledgedAt}
                  onClick={()=>void handleUpdateTicket({acknowledge:true})}>{activeTicket.acknowledgedAt?"Acknowledged":"Record acknowledgement"}</button>
                <span>Owner {activeTicket.assignedToId || "Unassigned"}</span>
                <button type="button" className="rounded border px-2 py-1" disabled={updatingMeta}
                  onClick={()=>{const id=window.prompt("Support staff account ID");if(id?.trim()) void handleUpdateTicket({assignedToId:id.trim()});}}>Assign owner</button>
              </div>
              {!!activeTicket.history?.length && <details className="border-b p-3 text-xs">
                <summary>Case history</summary>
                {activeTicket.history.map(event=><p key={event.id}>{new Date(event.createdAt).toLocaleString("en-IN")} ? {event.status.replaceAll("_"," ")}{event.assignedToId ? " ? Owner "+event.assignedToId : ""}</p>)}
              </details>}
              <div className="px-5 py-4 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-mono font-bold text-slate-900">{activeTicket.ticketCode}</span>
                  <span>·</span>
                  <span>{activeTicket.source.replace(/_/g, ' ')}</span>
                  <span>{activeTicket.requestType}</span>
                  {activeTicket.acknowledgeDueAt && !activeTicket.acknowledgedAt &&
                    <span>Acknowledge by {new Date(activeTicket.acknowledgeDueAt).toLocaleString("en-IN")}</span>}
                  {activeTicket.resolutionDueAt && <span>Resolve by {new Date(activeTicket.resolutionDueAt).toLocaleString("en-IN")}</span>}
                  {activeTicket.outerDueAt && <span>Outer deadline {new Date(activeTicket.outerDueAt).toLocaleString("en-IN")}</span>}
                </div>
                <h2 className="text-base font-bold text-slate-900 m-0">{activeTicket.subject}</h2>
              </div>

              <div className="flex-1 p-4 space-y-3 max-h-[420px] overflow-y-auto bg-slate-50/50">
                {(activeTicket.messages || []).map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3.5 text-sm border ${
                      m.isInternalNote
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : m.senderType === 'ADMIN'
                        ? 'bg-indigo-50/70 border-indigo-200 text-slate-900 ml-4'
                        : 'bg-white border-slate-200 text-slate-800 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-1">
                      <span className="inline-flex items-center gap-1">
                        {m.isInternalNote && <Lock size={11} className="text-amber-700" />}
                        {m.isInternalNote
                          ? `Internal Note (${m.senderName || 'Staff'})`
                          : m.senderType === 'ADMIN'
                          ? m.senderName || 'Infano Support'
                          : m.senderName || 'Customer'}
                      </span>
                      <span className="text-slate-400 font-normal">
                        {new Date(m.createdAt).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="m-0 whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">{m.body}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 space-y-2.5 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        !isInternalNote ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Public Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(true)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1 ${
                        isInternalNote ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Lock size={11} />
                      Internal Note
                    </button>
                  </div>

                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setReplyBody(e.target.value);
                    }}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1 text-slate-600 bg-white max-w-[200px]"
                  >
                    <option value="">Insert canned reply...</option>
                    {CANNED_REPLIES.map((r, i) => (
                      <option key={i} value={r}>
                        {r.slice(0, 42)}...
                      </option>
                    ))}
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={isInternalNote ? 'Add a private note for team members...' : 'Write a reply to the customer...'}
                  className={`w-full rounded-xl border p-3 text-sm resize-none focus:outline-none ${
                    isInternalNote
                      ? 'border-amber-300 bg-amber-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sendingMessage || !replyBody.trim()}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    {sendingMessage ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    {isInternalNote ? 'Save Note' : 'Send Reply'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Right: Context Inspector */}
        <div className="lg:col-span-3 space-y-4">
          {activeTicket && (
            <>
              {/* Status & Priority */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                  Ticket Controls
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select
                    disabled={updatingMeta}
                    value={activeTicket.status}
                    onChange={(e) => handleUpdateTicket({ status: e.target.value as SupportStatus })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="WAITING_ON_CUSTOMER">Waiting on Customer</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                  <select
                    disabled={updatingMeta}
                    value={activeTicket.priority}
                    onChange={(e) => handleUpdateTicket({ priority: e.target.value as SupportPriority })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                  >
                    <option value="URGENT">Urgent (4h SLA)</option>
                    <option value="HIGH">High (24h SLA)</option>
                    <option value="NORMAL">Normal (48h SLA)</option>
                    <option value="LOW">Low (72h SLA)</option>
                  </select>
                </div>
                {activeTicket.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingMeta}
                    onClick={() => handleUpdateTicket({ status: 'RESOLVED' })}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 size={14} />
                    Mark Resolved
                  </button>
                )}

                {activeTicket.productCategory === 'DIGITAL' && activeTicket.userId && activeTicket.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingMeta}
                    onClick={async () => {
                      setUpdatingMeta(true);
                      try {
                        const res = await SupportService.adminRunAction(activeTicket.id, 'SYNC_DIGITAL_ACCESS');
                        toast.success(res.summary);
                        await Promise.all([fetchDetail(activeTicket.id), fetchTickets()]);
                      } catch (err: any) {
                        toast.error(err?.message || 'Could not sync digital access');
                      } finally {
                        setUpdatingMeta(false);
                      }
                    }}
                    className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} />
                    1-Click: Sync Digital Access
                  </button>
                )}

                {activeTicket.refundRequestId && activeTicket.status !== 'RESOLVED' && (
                  <button
                    type="button"
                    disabled={updatingMeta}
                    onClick={async () => {
                      setUpdatingMeta(true);
                      try {
                        const res = await SupportService.adminRunAction(activeTicket.id, 'APPROVE_REFUND');
                        toast.success(res.summary);
                        await Promise.all([fetchDetail(activeTicket.id), fetchTickets()]);
                      } catch (err: any) {
                        toast.error(err?.message || 'Could not approve refund');
                      } finally {
                        setUpdatingMeta(false);
                      }
                    }}
                    className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 size={14} />
                    1-Click: Approve Refund
                  </button>
                )}
              </div>

              {/* Customer Details */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                  Customer
                </h3>
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <User size={14} className="text-slate-400" />
                  {activeTicket.customerName || 'Guest / Parent'}
                </div>
                {activeTicket.customerEmail && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail size={13} className="text-slate-400" />
                    <span className="truncate">{activeTicket.customerEmail}</span>
                  </div>
                )}
                {activeTicket.customerPhone && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone size={13} className="text-slate-400" />
                    <span>{activeTicket.customerPhone}</span>
                  </div>
                )}
              </div>

              {/* Linked Order & Product Context */}
              {(activeTicket.orderCode || activeTicket.productCode || detail?.context?.order) && (
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0 flex items-center gap-1.5">
                      {activeTicket.productCategory === 'DIGITAL' ? (
                        <Sparkles size={13} className="text-purple-600" />
                      ) : (
                        <Package size={13} className="text-blue-600" />
                      )}
                      Order &amp; Product
                    </h3>
                    {activeTicket.orderId && (
                      <Link
                        href={`/admin/orders/${activeTicket.orderId}`}
                        className="text-primary font-bold inline-flex items-center gap-1 hover:underline"
                      >
                        Open Order <ExternalLink size={11} />
                      </Link>
                    )}
                  </div>

                  {activeTicket.orderCode && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Order ID</span>
                      <span className="font-mono font-bold text-slate-900">{activeTicket.orderCode}</span>
                    </div>
                  )}
                  {activeTicket.invoiceId && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Invoice ID</span>
                      <span className="font-mono font-bold text-slate-900">{activeTicket.invoiceId}</span>
                    </div>
                  )}
                  {activeTicket.productCode && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Product ID</span>
                      <span className="font-mono font-bold text-slate-900">{activeTicket.productCode}</span>
                    </div>
                  )}
                  {detail?.context?.order && (
                    <>
                      <div className="flex justify-between pt-1 border-t border-slate-100">
                        <span className="text-slate-500">Payment</span>
                        <span className="font-bold text-slate-900">{detail.context.order.paymentStatus}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Fulfillment</span>
                        <span className="font-bold text-slate-900">{detail.context.order.orderStatus}</span>
                      </div>
                      {detail.context.order.awbNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">AWB</span>
                          <span className="font-mono font-bold text-slate-900">{detail.context.order.awbNumber}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Linked Enquiry Context */}
              {detail?.context?.enquiry && (
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                      Landing Enquiry
                    </h3>
                    <Link
                      href={`/admin/enquiries/${detail.context.enquiry.id}`}
                      className="text-primary font-bold inline-flex items-center gap-1 hover:underline"
                    >
                      Open Lead <ExternalLink size={11} />
                    </Link>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Type</span>
                    <span className="font-bold text-slate-900">{detail.context.enquiry.type}</span>
                  </div>
                  {detail.context.enquiry.cityState && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Location</span>
                      <span className="font-semibold text-slate-800">{detail.context.enquiry.cityState}</span>
                    </div>
                  )}
                </div>
              )}

              {activeTicket.priority === 'URGENT' && activeTicket.status === 'OPEN' && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs text-red-900 flex items-start gap-2">
                  <AlertTriangle size={15} className="text-red-600 shrink-0 mt-0.5" />
                  <span>Urgent ticket — target first response within 4 hours.</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
