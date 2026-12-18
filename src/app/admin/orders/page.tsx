'use client';

import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api-client';
import { ShoppingBag, Search, Filter, Eye, Clock, CheckCircle, Truck, XCircle, Package, CreditCard, AlertCircle, BookmarkCheck, Phone, X, Download, Copy } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { formatIndianDate, formatOrderId, getOrderCountry, getCurrencySymbol } from '@/lib/utils';
import { AdminTransactionsPanel } from '@/features/orders/components/AdminTransactionsPanel';
import { downloadCsv } from '@/features/admin/lib/csv-export';

export default function AdminOrdersPage() {
  const [activeTab, setActiveTab] = useState<'orders' | 'reservations' | 'transactions'>('orders');
  const [reservations, setReservations] = useState<any[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [reservationSearch, setReservationSearch] = useState('');
  const [reservationStatusFilter, setReservationStatusFilter] = useState('ALL');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');
  const [isActiveFilter, setIsActiveFilter] = useState(true);
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [fulfillmentFilter, setFulfillmentFilter] = useState('ALL');
  const [productTypeFilter, setProductTypeFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [isInitialized, setIsInitialized] = useState(false);

  const filterContainerRef = useRef<HTMLDivElement>(null);
  const recordsPerPage = 15;
  const [stats, setStats] = useState({
    totalOrders: 0, totalRevenue: 0, onlineRevenue: 0, codRevenue: 0,
    onlineCount: 0, codCount: 0, placedCount: 0, processingCount: 0,
    onHoldCount: 0,
    shippedCount: 0, deliveredCount: 0, failedCount: 0, cancelledCount: 0
  });
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Load initial filters and page from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSearchTerm = localStorage.getItem('orders_searchTerm') || '';
      const savedDateFrom = localStorage.getItem('orders_dateFrom') || '';
      const savedDateTo = localStorage.getItem('orders_dateTo') || '';
      const savedStatusFilter = localStorage.getItem('orders_statusFilter') || 'ALL';
      const savedPaymentMethodFilter = localStorage.getItem('orders_paymentMethodFilter') || 'ALL';
      const savedPaymentStatusFilter = localStorage.getItem('orders_paymentStatusFilter') || 'ALL';
      const savedIsActiveFilter = localStorage.getItem('orders_isActiveFilter') !== 'false';
      const savedCountryFilter = localStorage.getItem('orders_countryFilter') || 'ALL';
      const savedProductTypeFilter = localStorage.getItem('orders_productTypeFilter') || 'ALL';
      const savedCurrentPage = localStorage.getItem('orders_currentPage')
        ? parseInt(localStorage.getItem('orders_currentPage')!, 10)
        : 1;

      setSearchTerm(savedSearchTerm);
      setDateFrom(savedDateFrom);
      setDateTo(savedDateTo);
      setStatusFilter(savedStatusFilter);
      setPaymentMethodFilter(savedPaymentMethodFilter);
      setPaymentStatusFilter(savedPaymentStatusFilter);
      setIsActiveFilter(savedIsActiveFilter);
      setCountryFilter(savedCountryFilter);
      setProductTypeFilter(savedProductTypeFilter);
      setCurrentPage(savedCurrentPage);
      setIsInitialized(true);

      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'transactions' || tabParam === 'reservations' || tabParam === 'orders') {
        setActiveTab(tabParam);
      }
      const statusParam = params.get('status');
      if (statusParam) {
        setStatusFilter(statusParam);
        setCurrentPage(1);
      }
    }
  }, []);

  useEffect(() => {
    if (!isInitialized || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (activeTab === 'orders') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', activeTab);
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeTab, isInitialized]);

  // Save filters and page to localStorage when they change
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('orders_searchTerm', searchTerm);
    localStorage.setItem('orders_dateFrom', dateFrom);
    localStorage.setItem('orders_dateTo', dateTo);
    localStorage.setItem('orders_statusFilter', statusFilter);
    localStorage.setItem('orders_paymentMethodFilter', paymentMethodFilter);
    localStorage.setItem('orders_paymentStatusFilter', paymentStatusFilter);
    localStorage.setItem('orders_isActiveFilter', isActiveFilter.toString());
    localStorage.setItem('orders_countryFilter', countryFilter);
    localStorage.setItem('orders_productTypeFilter', productTypeFilter);
    localStorage.setItem('orders_currentPage', currentPage.toString());
  }, [isInitialized, searchTerm, dateFrom, dateTo, statusFilter, paymentMethodFilter, paymentStatusFilter, isActiveFilter, countryFilter, productTypeFilter, currentPage]);

  // Click outside to close filters
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterContainerRef.current && !filterContainerRef.current.contains(event.target as Node)) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    const delayDebounceFn = setTimeout(() => {
      fetchOrders();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [isInitialized, currentPage, searchTerm, dateFrom, dateTo, statusFilter, paymentMethodFilter, paymentStatusFilter, isActiveFilter, countryFilter, fulfillmentFilter, productTypeFilter]);

  const fetchReservations = async () => {
    try {
      setReservationsLoading(true);
      const res = await apiClient.get<any[]>('/admin/enquiries');
      const rows = Array.isArray(res) ? res : [];
      setReservations(
        rows.filter(
          (r: any) => r.type === 'product_reservation' || r.type === 'parent_preorder'
        )
      );
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setReservationsLoading(false);
    }
  };

  useEffect(() => {
    void fetchReservations();
  }, []);

  const handleUpdateReservationStatus = async (id: string, status: string) => {
    try {
      await apiClient.patch(`/admin/enquiries/${id}`, { status });
      setReservations((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    } catch (err) {
      console.error('Failed to update reservation status:', err);
    }
  };

  const filteredReservations = reservations.filter((r) => {
    const matchesStatus =
      reservationStatusFilter === 'ALL' || r.status === reservationStatusFilter;
    const q = reservationSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (r.contactName || '').toLowerCase().includes(q) ||
      (r.phone || '').toLowerCase().includes(q) ||
      (r.details || '').toLowerCase().includes(q) ||
      (r.goals || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      queryParams.append('page', currentPage.toString());
      queryParams.append('limit', recordsPerPage.toString());
      queryParams.append('isActive', isActiveFilter.toString());
      if (searchTerm) queryParams.append('search', searchTerm);
      if (dateFrom) queryParams.append('dateFrom', dateFrom);
      if (dateTo) queryParams.append('dateTo', dateTo);
      if (statusFilter !== 'ALL') queryParams.append('status', statusFilter);
      if (paymentMethodFilter !== 'ALL') queryParams.append('paymentMethod', paymentMethodFilter);
      if (paymentStatusFilter !== 'ALL') queryParams.append('paymentStatus', paymentStatusFilter);
      if (countryFilter !== 'ALL') queryParams.append('country', countryFilter);
      if (fulfillmentFilter !== 'ALL') queryParams.append('fulfillmentType', fulfillmentFilter);
      if (productTypeFilter !== 'ALL') queryParams.append('productType', productTypeFilter);

      const response = await apiClient.get<any>(`/admin/orders?${queryParams.toString()}`);

      if (response && response.orders) {
        setOrders(response.orders);
      } else {
        setOrders([]);
      }

      if (response && response.stats) {
        setStats(response.stats);
      }

      if (response && response.pagination) {
        setTotalPages(response.pagination.pages);
        setTotalRecords(response.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch orders', error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED': return 'bg-blue-100 text-blue-600';
      case 'PROCESSING': return 'bg-amber-100 text-amber-600';
      case 'ON_HOLD': return 'bg-orange-100 text-orange-655 border border-orange-200/50';
      case 'SHIPPED': return 'bg-indigo-100 text-indigo-600';
      case 'DELIVERED': return 'bg-green-100 text-green-600';
      case 'CANCELLED': return 'bg-rose-100 text-rose-600';
      case 'FAILED': return 'bg-red-100 text-red-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PLACED': return <Clock size={14} />;
      case 'PROCESSING': return <Package size={14} />;
      case 'ON_HOLD': return <AlertCircle size={14} />;
      case 'SHIPPED': return <Truck size={14} />;
      case 'DELIVERED': return <CheckCircle size={14} />;
      case 'CANCELLED': return <XCircle size={14} />;
      case 'FAILED': return <XCircle size={14} />;
      default: return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PLACED': return 'Order Placed';
      case 'PROCESSING': return 'Processing';
      case 'ON_HOLD': return 'On Hold';
      case 'SHIPPED': return 'Shipped';
      case 'DELIVERED': return 'Delivered';
      case 'CANCELLED': return 'Cancelled';
      case 'FAILED': return 'Failed';
      default: return status;
    }
  };



  const getPeriodLabel = () => {
    if (!dateFrom && !dateTo) return 'All time';

    const formatDate = (dateString: string) => {
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    if (dateFrom && dateTo) return `${formatDate(dateFrom)} - ${formatDate(dateTo)}`;
    if (dateFrom) return `From ${formatDate(dateFrom)}`;
    if (dateTo) return `Up to ${formatDate(dateTo)}`;
    return 'All time';
  };

  return (
    <div className="space-y-6">
      <div className="admin-header flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <ShoppingBag className="text-primary" size={30} />
            Orders &amp; Payments
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-1">Manage orders, reservations, and payment transactions.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 bg-white p-2 rounded-2xl border border-border shadow-2xs w-fit">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase px-2">From</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
              className="text-sm font-medium border-none focus:ring-0 cursor-pointer outline-none px-2 py-1 bg-transparent"
            />
          </div>
          <div className="h-8 w-px bg-border"></div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-muted-foreground uppercase px-2">To</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
              className="text-sm font-medium border-none focus:ring-0 cursor-pointer outline-none px-2 py-1 bg-transparent"
            />
          </div>
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(''); setDateTo(''); setCurrentPage(1); }}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors ml-1"
              title="Clear Filter"
            >
              <XCircle size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Section Tabs: Book Orders vs Coming Soon Reservations */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-primary text-white shadow-sm'
              : 'bg-white text-slate-600 border border-border hover:bg-slate-50'
          }`}
        >
          <ShoppingBag size={16} />
          Book Orders
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reservations')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'reservations'
              ? 'bg-primary text-white shadow-sm'
              : 'bg-white text-slate-600 border border-border hover:bg-slate-50'
          }`}
        >
          <BookmarkCheck size={16} />
          Reservations
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-extrabold ${
              activeTab === 'reservations'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {reservations.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('transactions')}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'transactions'
              ? 'bg-primary text-white shadow-sm'
              : 'bg-white text-slate-600 border border-border hover:bg-slate-50'
          }`}
        >
          <CreditCard size={16} />
          Transactions
        </button>
      </div>

      {activeTab === 'transactions' ? (
        <AdminTransactionsPanel />
      ) : activeTab === 'reservations' ? (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-border shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Product Reservations
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Zero-rupee pre-orders submitted from Parents &amp; All Products pages.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reservationSearch}
                  onChange={(e) => setReservationSearch(e.target.value)}
                  placeholder="Search name, phone, product..."
                  className="pl-9 pr-4 py-2 rounded-xl border border-border text-sm bg-slate-50 focus:bg-white outline-none"
                />
              </div>
              <select
                value={reservationStatusFilter}
                onChange={(e) => setReservationStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border text-sm font-semibold bg-white outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="CONVERTED">Converted</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>

          {reservationsLoading ? (
            <div className="py-12 text-center text-sm font-medium text-muted-foreground">
              Loading reservations...
            </div>
          ) : filteredReservations.length === 0 ? (
            <div className="py-12 text-center text-sm font-medium text-muted-foreground">
              No product reservations found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Supporting Message</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-sm">
                  {filteredReservations.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                        {formatIndianDate(r.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {r.contactName || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {r.phone ? (
                          <a
                            href={`tel:${r.phone}`}
                            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                          >
                            <Phone size={13} />
                            {r.phone}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {r.details || '—'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-[280px]">
                        {r.goals || '—'}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={r.status || 'NEW'}
                          onChange={(e) =>
                            void handleUpdateReservationStatus(r.id, e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-bold bg-white"
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="CONVERTED">CONVERTED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>

      {/* Overview Cards */}
      <div className="bg-white rounded-2xl p-5 border border-border shadow-2xs flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag size={14} className="text-primary" /> Total Orders
              </span>
              <div className="flex items-baseline gap-2.5 mt-1.5">
                <span className="text-3xl font-black text-slate-900 tabular-nums">{stats.totalOrders}</span>
                <span className="text-xs font-medium text-muted-foreground">{getPeriodLabel()}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { setPaymentMethodFilter(prev => prev === 'ONLINE' ? 'ALL' : 'ONLINE'); setCurrentPage(1); }}
            className={`text-left px-5 py-4 rounded-xl border flex items-center gap-4 transition-all cursor-pointer ${paymentMethodFilter === 'ONLINE'
                ? 'bg-blue-100/80 border-blue-400 ring-1 ring-blue-400'
                : 'bg-blue-50/50 border-blue-100 hover:border-blue-300'
              }`}
          >
            <div className="p-2.5 bg-blue-100/70 rounded-xl shrink-0">
              <CreditCard className="text-blue-600" size={22} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Online Paid</div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-slate-900 tabular-nums">{stats.onlineCount}</span>
                <span className="text-xs font-bold text-blue-700 tabular-nums">· ₹{stats.onlineRevenue.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { setPaymentMethodFilter(prev => prev === 'COD' ? 'ALL' : 'COD'); setCurrentPage(1); }}
            className={`text-left px-5 py-4 rounded-xl border flex items-center gap-4 transition-all cursor-pointer ${paymentMethodFilter === 'COD'
                ? 'bg-amber-100/80 border-amber-400 ring-1 ring-amber-400'
                : 'bg-amber-50/50 border-amber-100 hover:border-amber-300'
              }`}
          >
            <div className="p-2.5 bg-amber-100/70 rounded-xl shrink-0">
              <Truck className="text-amber-600" size={22} />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">COD Orders</div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-slate-900 tabular-nums">{stats.codCount}</span>
                <span className="text-xs font-bold text-amber-700 tabular-nums">· ₹{stats.codRevenue.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-3 border-t border-slate-100">
          {[
            { key: 'PLACED', label: 'Placed', count: stats.placedCount, idle: 'bg-slate-50 border-slate-200/70 hover:border-slate-300 text-slate-700', active: 'bg-slate-200 border-slate-400 ring-1 ring-slate-400 text-slate-900' },
            { key: 'PROCESSING', label: 'Processing', count: stats.processingCount, idle: 'bg-amber-50/40 border-amber-100 hover:border-amber-300 text-amber-800', active: 'bg-amber-100 border-amber-400 ring-1 ring-amber-400 text-amber-900' },
            { key: 'ON_HOLD', label: 'On Hold', count: stats.onHoldCount, idle: 'bg-orange-50/40 border-orange-100 hover:border-orange-300 text-orange-800', active: 'bg-orange-100 border-orange-400 ring-1 ring-orange-400 text-orange-900' },
            { key: 'SHIPPED', label: 'Shipped', count: stats.shippedCount, idle: 'bg-indigo-50/40 border-indigo-100 hover:border-indigo-300 text-indigo-800', active: 'bg-indigo-100 border-indigo-400 ring-1 ring-indigo-400 text-indigo-900' },
            { key: 'DELIVERED', label: 'Delivered', count: stats.deliveredCount, idle: 'bg-emerald-50/40 border-emerald-100 hover:border-emerald-300 text-emerald-800', active: 'bg-emerald-100 border-emerald-400 ring-1 ring-emerald-400 text-emerald-900' },
            { key: 'FAILED', label: 'Failed', count: stats.failedCount, idle: 'bg-red-50/40 border-red-100 hover:border-red-300 text-red-800', active: 'bg-red-100 border-red-400 ring-1 ring-red-400 text-red-900' },
            { key: 'CANCELLED', label: 'Cancelled', count: stats.cancelledCount, idle: 'bg-rose-50/40 border-rose-100 hover:border-rose-300 text-rose-800', active: 'bg-rose-100 border-rose-400 ring-1 ring-rose-400 text-rose-900' },
          ].map((tile) => (
            <button
              key={tile.key}
              type="button"
              onClick={() => { setStatusFilter(prev => prev === tile.key ? 'ALL' : tile.key); setCurrentPage(1); }}
              className={`text-left rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                statusFilter === tile.key ? tile.active : tile.idle
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-wider truncate">{tile.label}</span>
              <span className="text-base font-extrabold tabular-nums">{tile.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-border overflow-hidden">
        <div className="p-6 border-b border-border bg-slate-50/50 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input
                type="text"
                placeholder="Search by Order ID, Name, Email or Phone..."
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-border bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </div>

            {(() => {
              const activeFilterCount =
                (countryFilter !== 'ALL' ? 1 : 0) +
                (!isActiveFilter ? 1 : 0) +
                (statusFilter !== 'ALL' ? 1 : 0) +
                (paymentMethodFilter !== 'ALL' ? 1 : 0) +
                (paymentStatusFilter !== 'ALL' ? 1 : 0) +
                (fulfillmentFilter !== 'ALL' ? 1 : 0) +
                (productTypeFilter !== 'ALL' ? 1 : 0);

              return (
                <div className="flex items-center gap-2.5 self-end md:self-auto">
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('ALL');
                        setPaymentMethodFilter('ALL');
                        setPaymentStatusFilter('ALL');
                        setIsActiveFilter(true);
                        setCountryFilter('ALL');
                        setFulfillmentFilter('ALL');
                        setProductTypeFilter('ALL');
                        setCurrentPage(1);
                      }}
                      className="text-xs font-bold text-primary hover:underline px-2 py-1.5 cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      downloadCsv(
                        `orders-${new Date().toISOString().slice(0, 10)}.csv`,
                        ['Order ID', 'Customer', 'Email', 'Phone', 'Amount', 'Currency', 'Payment Method', 'Payment Status', 'Order Status', 'Date'],
                        orders.map((o) => [
                          formatOrderId(o.orderNumber || o.id),
                          o.guestName || o.user?.username || 'Parent',
                          o.guestEmail || o.user?.email || '',
                          o.guestPhone || o.user?.phone || '',
                          o.totalAmount ?? 0,
                          o.currency || 'INR',
                          o.paymentMethod || '',
                          o.paymentStatus || '',
                          o.orderStatus || '',
                          o.createdAt ? new Date(o.createdAt).toISOString() : '',
                        ])
                      );
                      toast.success(`Exported ${orders.length} order(s)`);
                    }}
                    disabled={orders.length === 0}
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-border bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm disabled:opacity-50 cursor-pointer"
                  >
                    <Download size={16} />
                    <span className="hidden sm:inline">Export CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition-colors font-bold text-sm cursor-pointer ${
                      showFilters || activeFilterCount > 0
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'border-border bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Filter size={17} />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="ml-0.5 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-white/20 text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              );
            })()}
          </div>

          {/* Active Filter Chips */}
          {(countryFilter !== 'ALL' ||
            !isActiveFilter ||
            statusFilter !== 'ALL' ||
            paymentMethodFilter !== 'ALL' ||
            paymentStatusFilter !== 'ALL' ||
            fulfillmentFilter !== 'ALL' ||
            productTypeFilter !== 'ALL') && (
            <div className="flex flex-wrap items-center gap-2">
              {statusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setStatusFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Status:</span> {getStatusLabel(statusFilter)}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {productTypeFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setProductTypeFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Product:</span> {productTypeFilter}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {fulfillmentFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setFulfillmentFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Fulfillment:</span> {fulfillmentFilter === 'PHYSICAL' ? 'Paperback / Hybrid' : 'Digital Only'}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {paymentMethodFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setPaymentMethodFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Method:</span> {paymentMethodFilter}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {paymentStatusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setPaymentStatusFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Payment:</span> {paymentStatusFilter}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {countryFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setCountryFilter('ALL'); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Country:</span> {countryFilter}
                  <X size={13} className="text-slate-400" />
                </button>
              )}
              {!isActiveFilter && (
                <button
                  type="button"
                  onClick={() => { setIsActiveFilter(true); setCurrentPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border text-xs font-semibold text-slate-700 hover:border-primary/40 cursor-pointer"
                >
                  <span className="text-muted-foreground">Visibility:</span> Inactive Orders
                  <X size={13} className="text-slate-400" />
                </button>
              )}
            </div>
          )}

          {/* Compact Multi-Column Filter Bar */}
          {showFilters && (
            <div className="pt-4 border-t border-border/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-in fade-in duration-200">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Order Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PLACED">Placed</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Product Type</label>
                <select
                  value={productTypeFilter}
                  onChange={(e) => { setProductTypeFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Product Types</option>
                  <option value="COURSE">Course</option>
                  <option value="EBOOK">eBook</option>
                  <option value="BOOK">Paperback Book</option>
                  <option value="WORKBOOK">Workbook</option>
                  <option value="COMBO">Combo Bundle</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Fulfillment</label>
                <select
                  value={fulfillmentFilter}
                  onChange={(e) => { setFulfillmentFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Types</option>
                  <option value="PHYSICAL">Paperback / Hybrid</option>
                  <option value="DIGITAL">Digital Only</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Payment Status</label>
                <select
                  value={paymentStatusFilter}
                  onChange={(e) => { setPaymentStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Payment Method</label>
                <select
                  value={paymentMethodFilter}
                  onChange={(e) => { setPaymentMethodFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Methods</option>
                  <option value="ONLINE">Online</option>
                  <option value="COD">Cash on Delivery</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Country</label>
                <select
                  value={countryFilter}
                  onChange={(e) => { setCountryFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ALL">All Countries</option>
                  <option value="IN">India (IND)</option>
                  <option value="US">United States (US)</option>
                  <option value="UK">United Kingdom (UK)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Order Visibility</label>
                <select
                  value={isActiveFilter ? 'ACTIVE' : 'INACTIVE'}
                  onChange={(e) => { setIsActiveFilter(e.target.value === 'ACTIVE'); setCurrentPage(1); }}
                  className="w-full border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary bg-white"
                >
                  <option value="ACTIVE">Active Orders</option>
                  <option value="INACTIVE">Inactive Orders</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-slate-50/80">
                <th className="px-5 py-3.5">Order &amp; Items</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded w-36 mb-1.5" /><div className="h-3 bg-slate-100 rounded w-24" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded w-28 mb-1.5" /><div className="h-3 bg-slate-100 rounded w-36" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded w-14 ml-auto" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-5 py-4"><div className="h-6 bg-slate-100 rounded-full w-24" /></td>
                    <td className="px-5 py-4"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-5 py-4"><div className="h-8 bg-slate-100 rounded-xl w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : orders.length > 0 ? (
                orders.map((order) => {
                  const c = getOrderCountry(order);
                  const isUS = c === 'US';
                  const isUK = c === 'UK' || c === 'GB';
                  const flag = isUS ? '🇺🇸' : isUK ? '🇬🇧' : '🇮🇳';
                  const label = isUS ? 'US' : isUK ? 'UK' : 'IN';
                  const badgeClass = isUS ? 'bg-blue-50 text-blue-700 border-blue-200' : isUK ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200';

                  const isFailed = (order.paymentMethod === 'ONLINE' && order.paymentStatus !== 'COMPLETED' && !order.razorpayPaymentId && !order.paypalCaptureId && order.orderStatus !== 'CANCELLED') || order.paymentStatus === 'FAILED' || order.orderStatus === 'FAILED';
                  const displayStatus = isFailed ? 'FAILED' : order.orderStatus;

                  const itemCount = order.items?.length || 0;
                  const firstTitle = order.items?.[0]?.product?.title;
                  const itemSummary = firstTitle
                    ? itemCount > 1
                      ? `${firstTitle} +${itemCount - 1} more`
                      : firstTitle
                    : `${itemCount} Item(s)`;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              const formatted = formatOrderId(order.orderNumber || order.id);
                              void navigator.clipboard?.writeText(formatted);
                              toast.success(`Copied ${formatted}`);
                            }}
                            title="Copy Order ID"
                            className="inline-flex items-center gap-1 font-mono font-bold text-xs text-slate-900 hover:text-primary transition-colors cursor-pointer"
                          >
                            <span>{formatOrderId(order.orderNumber || order.id)}</span>
                            <Copy size={11} className="opacity-0 group-hover:opacity-60 transition-opacity" />
                          </button>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase ${badgeClass}`}>
                            <span>{flag}</span>
                            <span>{label}</span>
                          </span>
                          <span className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${order.hasPhysicalItems === false ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'bg-amber-50 text-amber-800 border border-amber-200'}`}>
                            {order.hasPhysicalItems === false ? 'Digital' : 'Paperback'}
                          </span>
                          {order.isActive === false && (
                            <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                              Inactive
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 font-medium mt-1 truncate max-w-[260px]" title={itemSummary}>
                          {itemSummary}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-sm text-slate-900 truncate max-w-[180px]">{order.guestName || order.user?.username || 'Guest'}</div>
                        <div className="text-xs text-slate-500 truncate max-w-[200px]">{order.guestEmail || 'No Email'}</div>
                        {(order.guestPhone || order.user?.phone) && (
                          <div className="text-xs text-slate-400">{order.guestPhone || order.user?.phone}</div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="font-extrabold text-sm text-slate-900 tabular-nums">{getCurrencySymbol(order)}{order.totalAmount}</div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-slate-700">
                            {order.paymentMethod === 'ONLINE' ? (
                              order.paypalOrderId || order.paypalCaptureId || isUS || isUK
                                ? 'Online · PayPal'
                                : 'Online · Razorpay'
                            ) : (
                              'COD'
                            )}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full w-fit uppercase tracking-wide ${
                            order.paymentStatus === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : order.paymentStatus === 'FAILED' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${getStatusColor(displayStatus)}`}>
                          {getStatusIcon(displayStatus)}
                          {getStatusLabel(displayStatus)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500 font-medium whitespace-nowrap">
                        {formatIndianDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-primary hover:text-white transition-colors text-xs font-bold"
                        >
                          <Eye size={14} />
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-500">
                      <ShoppingBag size={36} className="text-slate-300" />
                      <p className="font-bold text-sm text-slate-700">No orders found matching your filters</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm('');
                          setStatusFilter('ALL');
                          setPaymentMethodFilter('ALL');
                          setPaymentStatusFilter('ALL');
                          setIsActiveFilter(true);
                          setCountryFilter('ALL');
                          setFulfillmentFilter('ALL');
                          setProductTypeFilter('ALL');
                          setCurrentPage(1);
                        }}
                        className="mt-1 px-4 py-1.5 rounded-xl border border-border bg-white hover:bg-slate-50 text-xs font-bold text-primary cursor-pointer"
                      >
                        Reset all filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4 bg-white">
            <span className="text-sm text-muted-foreground font-medium">
              Showing <span className="font-bold text-foreground">{(currentPage - 1) * recordsPerPage + 1}</span> to <span className="font-bold text-foreground">{Math.min(currentPage * recordsPerPage, totalRecords)}</span> of <span className="font-bold text-foreground">{totalRecords}</span> orders
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="px-4 py-2 border border-border rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-slate-50 transition-colors"
              >
                Previous
              </button>
              <div className="flex items-center gap-1 hidden sm:flex">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(currentPage - p) <= 1)
                  .map((p, i, arr) => (
                    <React.Fragment key={p}>
                      {i > 0 && arr[i - 1] !== p - 1 && <span className="px-1 text-slate-400">...</span>}
                      <button
                        onClick={() => setCurrentPage(p)}
                        className={`w-8 h-8 rounded-xl text-sm font-bold flex items-center justify-center transition-colors ${currentPage === p ? 'bg-primary text-white' : 'hover:bg-slate-100 text-slate-600'}`}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  ))}
              </div>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="px-4 py-2 border border-border rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-slate-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
}
