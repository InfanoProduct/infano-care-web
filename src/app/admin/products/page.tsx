'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Plus,
  Loader2,
  Trash2,
  Edit,
  Package,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { ShopService, Product, ProductType } from '@/services/shop.service';
import { formatProductBadgeLabel } from '@/store/cart-store';
import { toast } from 'react-hot-toast';

const TYPE_TABS: { key: 'ALL' | ProductType; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'COURSE', label: 'Courses' },
  { key: 'EBOOK', label: 'eBooks' },
  { key: 'BOOK', label: 'Books' },
  { key: 'WORKBOOK', label: 'Workbooks' },
  { key: 'COMBO', label: 'Combos' },
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'ALL' | ProductType>('ALL');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await ShopService.adminGetProducts();
      setProducts(data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? Existing orders will not be affected.`)) return;
    try {
      await ShopService.adminDeleteProduct(id);
      toast.success('Product deleted');
      loadProducts();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const toggleStatus = async (product: Product) => {
    try {
      await ShopService.adminUpdateProduct(product.id, { isActive: !product.isActive });
      toast.success(`Product ${!product.isActive ? 'activated' : 'deactivated'}`);
      loadProducts();
    } catch {
      toast.error('Failed to update product status');
    }
  };

  const filtered = useMemo(() => {
    if (typeFilter === 'ALL') return products;
    return products.filter((p) => (p.type || 'BOOK') === typeFilter);
  }, [products, typeFilter]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="font-bold text-muted-foreground">Loading product catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="admin-header flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">
            Products <span className="text-primary">&amp; Bundles</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage courses, eBooks, paperback books, workbooks, and combo bundles
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="btn-primary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={20} />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Type Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TYPE_TABS.map((tab) => {
          const count =
            tab.key === 'ALL'
              ? products.length
              : products.filter((p) => (p.type || 'BOOK') === tab.key).length;
          const active = typeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setTypeFilter(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all border ${
                active
                  ? 'bg-primary text-white border-primary shadow-md'
                  : 'bg-white text-slate-600 border-border hover:border-primary/40'
              }`}
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="glass-card rounded-[2.5rem] border-primary/5 overflow-hidden shadow-2xl">
        <div className="p-6 md:p-8 border-b border-border/30 flex items-center justify-between bg-primary/5">
          <h2 className="text-xl font-black flex items-center gap-2">
            <Package className="text-primary" size={24} />
            Catalog Items
          </h2>
          <span className="text-xs font-black bg-white/70 px-3 py-1 rounded-full border border-border uppercase tracking-widest text-muted-foreground">
            {filtered.length} Items
          </span>
        </div>

        <div className="divide-y divide-border/30">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground font-bold">
              No products in this category yet.
            </div>
          ) : (
            filtered.map((product) => {
              const formatLabel = formatProductBadgeLabel(product.format);
              const isDigital = product.format === 'DIGITAL';
              const bundleCount = Array.isArray(product.bundleItems)
                ? product.bundleItems.length
                : 0;

              return (
                <div
                  key={product.id}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-primary/[0.02] transition-all group"
                >
                  <div className="flex items-center gap-5 min-w-0">
                    <div className="w-20 h-24 rounded-2xl overflow-hidden bg-secondary border border-border/50 flex-shrink-0 shadow-md">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground/40">
                          <ShoppingBag size={28} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            isDigital
                              ? 'bg-sky-100 text-sky-700'
                              : product.format === 'HYBRID'
                                ? 'bg-pink-100 text-pink-700'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {formatLabel}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {product.type || 'BOOK'}
                        </span>
                        {!product.isActive && (
                          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-100 text-red-700">
                            Inactive
                          </span>
                        )}
                      </div>

                      <p className="font-extrabold text-xl line-clamp-1 group-hover:text-primary transition-colors">
                        {product.title}
                      </p>

                      {product.subtitle && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {product.subtitle}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-600">
                        <span className="text-base font-black text-slate-900">
                          ₹{product.price.toLocaleString('en-IN')}
                          {product.mrp && product.mrp > product.price && (
                            <span className="ml-1.5 text-xs text-slate-400 line-through font-semibold">
                              ₹{product.mrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </span>
                        <span>
                          {isDigital
                            ? 'Unlimited (Digital)'
                            : `Stock: ${product.stock}`}
                        </span>
                        {bundleCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-primary">
                            <Layers size={13} />
                            {bundleCount} bundled items
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {product.slug && (
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        className="p-2.5 rounded-xl border border-border bg-white hover:bg-slate-50 text-slate-600"
                        title="View live PDP"
                      >
                        <ExternalLink size={16} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleStatus(product)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                        product.isActive
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {product.isActive ? 'Active' : 'Hidden'}
                    </button>
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="p-2.5 rounded-xl border border-border bg-white hover:border-primary text-primary"
                      title="Edit product"
                    >
                      <Edit size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id, product.title)}
                      className="p-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600"
                      title="Delete product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
