'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Search, Tag, Trash2, Edit, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ShopService } from '@/services/shop.service';
import { AdminConfirmDialog } from '@/features/admin/components/AdminConfirmDialog';

type CouponType = 'PERCENTAGE' | 'FLAT';

interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  expiryDate: string | null;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

interface CouponFormState {
  code: string;
  type: CouponType;
  value: string;
  minOrderAmount: string;
  maxDiscount: string;
  expiryDate: string;
  usageLimit: string;
  isActive: boolean;
}

const EMPTY_FORM: CouponFormState = {
  code: '',
  type: 'PERCENTAGE',
  value: '',
  minOrderAmount: '0',
  maxDiscount: '',
  expiryDate: '',
  usageLimit: '100',
  isActive: true,
};

function toDateInputValue(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

function couponToForm(coupon: Coupon): CouponFormState {
  return {
    code: coupon.code,
    type: coupon.type,
    value: String(coupon.value),
    minOrderAmount: String(coupon.minOrderAmount ?? 0),
    maxDiscount: coupon.maxDiscount !== null ? String(coupon.maxDiscount) : '',
    expiryDate: toDateInputValue(coupon.expiryDate),
    usageLimit: String(coupon.usageLimit ?? 100),
    isActive: coupon.isActive,
  };
}

export function AdminCouponsPanel() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState(false);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const data = await ShopService.adminListCoupons();
      setCoupons(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load promo codes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCoupons();
  }, []);

  const openCreateModal = () => {
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm(couponToForm(coupon));
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCoupon(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    const value = Number(form.value);
    const minOrderAmount = Number(form.minOrderAmount || 0);
    const usageLimit = Number(form.usageLimit || 100);
    const maxDiscount =
      form.type === 'PERCENTAGE' && form.maxDiscount.trim() !== ''
        ? Number(form.maxDiscount)
        : null;

    if (!code) {
      toast.error('Promo code is required');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      toast.error('Discount value must be greater than 0');
      return;
    }
    if (form.type === 'PERCENTAGE' && value > 100) {
      toast.error('Percentage discount cannot exceed 100%');
      return;
    }

    const payload = {
      code,
      type: form.type,
      value,
      minOrderAmount: Number.isFinite(minOrderAmount) && minOrderAmount >= 0 ? minOrderAmount : 0,
      maxDiscount: maxDiscount !== null && Number.isFinite(maxDiscount) && maxDiscount > 0 ? maxDiscount : null,
      expiryDate: form.expiryDate ? new Date(`${form.expiryDate}T23:59:59.999Z`).toISOString() : null,
      usageLimit: Number.isFinite(usageLimit) && usageLimit > 0 ? Math.floor(usageLimit) : 100,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingCoupon) {
        await ShopService.adminUpdateCoupon(editingCoupon.id, payload);
        toast.success('Promo code updated');
      } else {
        await ShopService.adminCreateCoupon(payload);
        toast.success('Promo code created');
      }
      setModalOpen(false);
      setEditingCoupon(null);
      setForm(EMPTY_FORM);
      await loadCoupons();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save promo code');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      await ShopService.adminUpdateCoupon(coupon.id, { isActive: !coupon.isActive });
      toast.success(`Promo code ${coupon.isActive ? 'deactivated' : 'activated'}`);
      await loadCoupons();
    } catch {
      toast.error('Failed to update promo code status');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingCoupon(true);
    try {
      await ShopService.adminDeleteCoupon(deleteTarget.id);
      toast.success('Promo code deleted');
      setDeleteTarget(null);
      await loadCoupons();
    } catch {
      toast.error('Failed to delete promo code');
    } finally {
      setDeletingCoupon(false);
    }
  };

  const filteredCoupons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter === 'ACTIVE' && !c.isActive) return false;
      if (statusFilter === 'INACTIVE' && c.isActive) return false;
      if (!q) return true;
      return c.code.toLowerCase().includes(q);
    });
  }, [coupons, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary" />
            Promo Codes
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Create and manage discount codes applied at checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Promo Code
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab === 'ACTIVE' ? 'Active' : 'Inactive'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-500 gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-primary" />
            <span className="text-sm font-medium">Loading promo codes...</span>
          </div>
        ) : filteredCoupons.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Tag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-700">No promo codes found</p>
            <p className="text-xs text-slate-500 mt-1">
              {coupons.length === 0
                ? 'Create your first promo code to offer discounts at checkout.'
                : 'Try clearing your search or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Discount</th>
                  <th className="px-5 py-3.5">Min Order</th>
                  <th className="px-5 py-3.5">Usage</th>
                  <th className="px-5 py-3.5">Expiry</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCoupons.map((coupon) => {
                  const isExpired =
                    coupon.expiryDate !== null && new Date(coupon.expiryDate) < new Date();
                  return (
                    <tr key={coupon.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-mono font-bold text-slate-900">
                        {coupon.code}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {coupon.type === 'PERCENTAGE' ? (
                          <span>
                            {coupon.value}% off
                            {coupon.maxDiscount ? (
                              <span className="text-xs text-slate-500 ml-1">
                                (max ₹{coupon.maxDiscount})
                              </span>
                            ) : null}
                          </span>
                        ) : (
                          <span>₹{coupon.value} flat off</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {coupon.minOrderAmount > 0 ? `₹${coupon.minOrderAmount}` : 'None'}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {coupon.usedCount} / {coupon.usageLimit}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {coupon.expiryDate ? (
                          <span className={isExpired ? 'text-rose-600 font-medium' : ''}>
                            {new Date(coupon.expiryDate).toLocaleDateString('en-IN')}
                            {isExpired ? ' (Expired)' : ''}
                          </span>
                        ) : (
                          'No expiry'
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(coupon)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            coupon.isActive
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {coupon.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(coupon)}
                            aria-label={`Edit ${coupon.code}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-primary hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(coupon)}
                            aria-label={`Delete ${coupon.code}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {editingCoupon ? `Edit ${editingCoupon.code}` : 'New Promo Code'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Promo Code *
                </label>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. WELCOME10"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Discount Type *
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as CouponType })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    {form.type === 'PERCENTAGE' ? 'Percentage (%) *' : 'Amount (₹) *'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={form.type === 'PERCENTAGE' ? '100' : undefined}
                    step="any"
                    required
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder={form.type === 'PERCENTAGE' ? '10' : '100'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Min Order Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                {form.type === 'PERCENTAGE' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                      Max Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={form.maxDiscount}
                      onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-slate-700">Active (usable at checkout)</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingCoupon ? 'Save Changes' : 'Create Promo Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete promo code?"
        description={
          deleteTarget
            ? `Are you sure you want to delete promo code "${deleteTarget.code}"? Customers will no longer be able to apply it at checkout.`
            : ''
        }
        confirmLabel="Delete Promo Code"
        loading={deletingCoupon}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
