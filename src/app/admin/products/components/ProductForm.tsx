'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  Package,
  Layers,
  Check,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  ShopService,
  Product,
  ProductType,
  ProductFormat,
  BundleItem,
  slugify,
} from '@/services/shop.service';
import ImageUploader from '@/components/upload/ImageUploader';
import { toast } from 'react-hot-toast';

interface ProductFormProps {
  productId?: string;
}

const PRODUCT_TYPES: { value: ProductType; label: string }[] = [
  { value: 'BOOK', label: 'Paperback Book' },
  { value: 'WORKBOOK', label: 'Workbook' },
  { value: 'EBOOK', label: 'eBook' },
  { value: 'COURSE', label: 'Course' },
  { value: 'COMBO', label: 'Combo Bundle' },
];

const PRODUCT_FORMATS: { value: ProductFormat; label: string }[] = [
  { value: 'PHYSICAL', label: 'PAPERBACK' },
  { value: 'DIGITAL', label: 'DIGITAL' },
  { value: 'HYBRID', label: 'PAPERBACK + DIGITAL' },
];

export default function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!productId);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [newHighlight, setNewHighlight] = useState('');

  const [formData, setFormData] = useState<Partial<Product>>({
    title: '',
    slug: '',
    subtitle: '',
    description: '',
    type: 'BOOK',
    format: 'PHYSICAL',
    ageRange: '10–14',
    totalPages: undefined,
    price: 0,
    mrp: undefined,
    imageUrl: '',
    stock: 100,
    isActive: true,
    courseId: '',
    landingPageUrl: '',
    highlights: [],
    bundleItems: [],
    shippingIN: 0,
    shippingUS: 0,
    shippingUK: 0,
    codChargeIN: 40,
  });

  useEffect(() => {
    ShopService.adminGetProducts()
      .then((list) => setCatalogProducts(list.filter((p) => p.type !== 'COMBO')))
      .catch(() => {});

    if (productId) {
      ShopService.adminGetProduct(productId)
        .then((prod) => {
          setFormData({
            ...prod,
            highlights: Array.isArray(prod.highlights) ? prod.highlights : [],
            bundleItems: Array.isArray(prod.bundleItems) ? prod.bundleItems : [],
          });
        })
        .catch(() => toast.error('Failed to load product'))
        .finally(() => setLoading(false));
    }
  }, [productId]);

  const isDigital = formData.format === 'DIGITAL';
  const isCombo = formData.type === 'COMBO';
  const showCourseField = formData.type === 'COURSE' || isCombo;

  const selectedBundleSlugs = new Set(
    (formData.bundleItems || []).map((b) => b.slug)
  );

  const toggleBundleItem = (prod: Product) => {
    const prodSlug = prod.slug || prod.id;
    const current = Array.isArray(formData.bundleItems) ? [...formData.bundleItems] : [];
    const exists = current.some((b) => b.slug === prodSlug);
    const updated: BundleItem[] = exists
      ? current.filter((b) => b.slug !== prodSlug)
      : [
          ...current,
          {
            slug: prodSlug,
            title: prod.title,
            type: prod.type || 'BOOK',
            format: prod.format || 'PHYSICAL',
          },
        ];

    // Auto-derive combo format from included items
    let nextFormat: ProductFormat = formData.format || 'PHYSICAL';
    if (isCombo && updated.length > 0) {
      const hasPhys = updated.some((b) => b.format === 'PHYSICAL' || b.format === 'HYBRID');
      const hasDig = updated.some((b) => b.format === 'DIGITAL' || b.format === 'HYBRID');
      nextFormat = hasPhys && hasDig ? 'HYBRID' : hasDig ? 'DIGITAL' : 'PHYSICAL';
    }

    setFormData((prev) => ({
      ...prev,
      bundleItems: updated,
      format: nextFormat,
    }));
  };

  const addHighlight = () => {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      highlights: [...(prev.highlights || []), trimmed],
    }));
    setNewHighlight('');
  };

  const removeHighlight = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      highlights: (prev.highlights || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title?.trim()) {
      toast.error('Product title is required');
      return;
    }

    setSaving(true);
    try {
      const payload: Partial<Product> = {
        ...formData,
        slug: formData.slug?.trim() || slugify(formData.title),
        price: Number(formData.price) || 0,
        mrp: formData.mrp ? Number(formData.mrp) : null,
        totalPages: formData.totalPages ? Number(formData.totalPages) : null,
        stock: isDigital ? 99999 : Number(formData.stock ?? 0),
        shippingIN: isDigital ? 0 : Number(formData.shippingIN ?? 0),
        codChargeIN: isDigital ? 0 : Number(formData.codChargeIN ?? 40),
        courseId: formData.courseId?.trim() || null,
        landingPageUrl: formData.landingPageUrl?.trim() || null,
      };

      if (productId) {
        await ShopService.adminUpdateProduct(productId, payload);
        toast.success('Product updated');
      } else {
        await ShopService.adminCreateProduct(payload);
        toast.success('Product created');
      }
      router.push('/admin/products');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">
            {productId ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure course, eBook, paperback book, workbook, or combo bundle details
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="px-5 py-2.5 rounded-xl border border-border bg-white text-sm font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-6 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Product'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-5 border border-border/50">
            <h2 className="text-lg font-black flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              Basic Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Product Type *
                </label>
                <select
                  value={formData.type || 'BOOK'}
                  onChange={(e) => {
                    const nextType = e.target.value as ProductType;
                    const nextFormat: ProductFormat =
                      nextType === 'COURSE' || nextType === 'EBOOK'
                        ? 'DIGITAL'
                        : nextType === 'BOOK' || nextType === 'WORKBOOK'
                          ? 'PHYSICAL'
                          : formData.format || 'HYBRID';
                    setFormData((prev) => ({ ...prev, type: nextType, format: nextFormat }));
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold"
                >
                  {PRODUCT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Format *
                </label>
                <select
                  value={formData.format || 'PHYSICAL'}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      format: e.target.value as ProductFormat,
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold"
                >
                  {PRODUCT_FORMATS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Title *
              </label>
              <input
                type="text"
                required
                value={formData.title || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Complete Growth Bundle"
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                  placeholder="auto-generated-from-title"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Age Range
                </label>
                <input
                  type="text"
                  value={formData.ageRange || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, ageRange: e.target.value }))}
                  placeholder="e.g. 10–14 or 6–8"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Subtitle
              </label>
              <input
                type="text"
                value={formData.subtitle || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, subtitle: e.target.value }))}
                placeholder="Short one-line summary shown on cards & PDP"
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Description *
              </label>
              <textarea
                rows={4}
                required
                value={formData.description || ''}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm"
              />
            </div>
          </div>

          {/* Bundle Items (when type === COMBO) */}
          {isCombo && (
            <div className="glass-card rounded-3xl p-6 space-y-4 border border-primary/20 bg-primary/[0.02]">
              <h2 className="text-lg font-black flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Included Bundle Items
              </h2>
              <p className="text-xs text-muted-foreground">
                Select the individual products included in this combo. Format is derived automatically.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {catalogProducts.map((prod) => {
                  const prodSlug = prod.slug || prod.id;
                  const checked = selectedBundleSlugs.has(prodSlug);
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => toggleBundleItem(prod)}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-all ${
                        checked
                          ? 'border-primary bg-primary/5 shadow-xs'
                          : 'border-border bg-white hover:border-primary/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{prod.title}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {prod.type} · ₹{prod.price}
                        </p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          checked ? 'bg-primary text-white' : 'border border-slate-300'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Highlights & Links */}
          <div className="glass-card rounded-3xl p-6 space-y-4 border border-border/50">
            <h2 className="text-lg font-black flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              PDP Highlights &amp; Integrations
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {showCourseField && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Linked Course ID (Auto-Enrolls on Payment)
                  </label>
                  <input
                    type="text"
                    value={formData.courseId || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, courseId: e.target.value }))
                    }
                    placeholder="e.g. hernext-foundation"
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Flagship Landing Page URL (Optional)
                </label>
                <input
                  type="text"
                  value={formData.landingPageUrl || ''}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, landingPageUrl: e.target.value }))
                  }
                  placeholder="e.g. /gigi-the-awkward-age-book"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-white text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Bullet Highlights
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addHighlight();
                    }
                  }}
                  placeholder="Add a highlight bullet..."
                  className="flex-1 px-4 py-2 rounded-xl border border-border bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={addHighlight}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>

              <ul className="space-y-2">
                {(formData.highlights || []).map((h, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white border border-border text-sm"
                  >
                    <span>{h}</span>
                    <button
                      type="button"
                      onClick={() => removeHighlight(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Pricing, Inventory & Image */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-4 border border-border/50">
            <h2 className="text-lg font-black">Pricing (INR)</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={formData.price ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, price: Number(e.target.value) }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  MRP (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.mrp ?? ''}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      mrp: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive ?? true}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, isActive: e.target.checked }))
                }
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm font-bold">Active (visible in store)</span>
            </label>
          </div>

          {!isDigital ? (
            <div className="glass-card rounded-3xl p-6 space-y-4 border border-border/50">
              <h2 className="text-lg font-black flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" />
                Inventory &amp; Shipping
              </h2>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.stock ?? 0}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, stock: Number(e.target.value) }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    India Shipping (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.shippingIN ?? 0}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, shippingIN: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    COD Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.codChargeIN ?? 40}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, codChargeIN: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-white text-sm"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl p-5 bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800">
              Digital product — unlimited stock and zero shipping charges applied automatically.
            </div>
          )}

          <div className="glass-card rounded-3xl p-6 space-y-3 border border-border/50">
            <h2 className="text-lg font-black">Product Cover Image</h2>
            <ImageUploader
              value={formData.imageUrl || ''}
              onUpload={(url: string) => setFormData((prev) => ({ ...prev, imageUrl: url }))}
            />
            <input
              type="text"
              value={formData.imageUrl || ''}
              onChange={(e) => setFormData((prev) => ({ ...prev, imageUrl: e.target.value }))}
              placeholder="/all-products-template/img/cover-aa.webp"
              className="w-full px-3.5 py-2 rounded-xl border border-border bg-white text-xs font-mono"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
