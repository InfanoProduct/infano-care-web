"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Package,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { ShopService, Product } from "@/services/shop.service";
import { useCartStore, formatProductBadgeLabel } from "@/store/cart-store";
import { useRegion } from "@/hooks/use-region";
import { useShopProducts } from "@/hooks/use-shop-products";

export function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { addItem, openCart } = useCartStore();
  const { getLocalizedLink } = useRegion();
  const { getProduct } = useShopProducts();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [pairWithBook, setPairWithBook] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await ShopService.getProduct(slug);
        if (active) {
          if (data && data.id) {
            setProduct(data);
          } else {
            setNotFoundError(true);
          }
        }
      } catch {
        if (active) setNotFoundError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-[#FFFAF6] flex flex-col items-center justify-center p-6">
        <div className="w-10 h-10 rounded-full border-4 border-[#C2456A]/20 border-t-[#C2456A] animate-spin mb-4" />
        <p className="text-xs font-bold uppercase tracking-widest text-[#8A7896]">
          Loading product details...
        </p>
      </div>
    );
  }

  if (notFoundError || !product) {
    return (
      <div className="min-h-[70vh] bg-[#FFFAF6] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-extrabold text-[#2D1E36] mb-2">Product Not Found</h1>
        <p className="text-sm text-[#6B5B7B] mb-6 max-w-md">
          We couldn&apos;t find the product you&apos;re looking for. Explore our full catalog below.
        </p>
        <Link
          href={getLocalizedLink("/all-products")}
          className="px-6 py-3 rounded-full bg-[#C2456A] text-white text-sm font-bold hover:bg-[#a83658] transition-colors"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const isDigital = product.format === "DIGITAL";
  const isHybrid = product.format === "HYBRID";
  const savings = product.mrp && product.mrp > product.price ? product.mrp - product.price : 0;
  const highlights = Array.isArray(product.highlights) ? product.highlights : [];
  const bundleItems = Array.isArray(product.bundleItems) ? product.bundleItems : [];

  const isWorkbook = product.slug === "the-awkward-age-workbook";
  const bookProduct = isWorkbook ? getProduct("the-awkward-age-book") : null;
  const printBundleProduct = isWorkbook ? getProduct("print-reader-bundle") : null;
  const bundlePrice = printBundleProduct?.price ?? 799;
  const bookPrice = bookProduct?.price ?? 499;
  const pairAddonPrice = Math.max(0, bundlePrice - product.price);
  const pairSavings = Math.max(0, product.price + bookPrice - bundlePrice);
  const activeProduct = isWorkbook && pairWithBook && printBundleProduct ? printBundleProduct : product;

  const handleAddToCart = () => {
    addItem(activeProduct, 1);
    openCart();
  };

  const handleBuyNow = () => {
    addItem(activeProduct, 1);
    router.push(getLocalizedLink("/checkout"));
  };

  return (
    <div className="min-h-screen bg-[#FFFAF6] py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href={getLocalizedLink("/all-products")}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#6B5B7B] hover:text-[#C2456A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Products</span>
          </Link>

          {product.landingPageUrl && (
            <Link
              href={getLocalizedLink(product.landingPageUrl)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C2456A] hover:underline"
            >
              <span>View full story &amp; previews</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#EFE5DF] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Product Visual */}
          <div className="md:col-span-5 bg-[#FBF4F7] p-8 flex flex-col items-center justify-center relative">
            <div className="w-full max-w-[280px] aspect-[4/5] rounded-2xl overflow-hidden shadow-lg bg-white flex items-center justify-center">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <BookOpen className="w-16 h-16 text-[#C2456A]/40" />
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                  isDigital
                    ? "bg-[#E6F4FE] text-[#1E6BA8]"
                    : isHybrid
                    ? "bg-[#FDEFF0] text-[#A8365A]"
                    : "bg-[#FFF4C7] text-[#8A6410]"
                }`}
              >
                {formatProductBadgeLabel(product.format)}
              </span>
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EFE5DF] text-[#5A4369]">
                {product.type}
              </span>
              {product.ageRange && (
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white border border-[#E6DCE4] text-[#6B5B7B]">
                  Ages {product.ageRange}
                </span>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2D1E36] leading-tight">
                {product.title}
              </h1>
              {product.subtitle && (
                <p className="mt-1.5 text-base font-semibold text-[#C2456A]">
                  {product.subtitle}
                </p>
              )}

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-black text-[#2D1E36]">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <span className="text-base text-[#9E8DA8] line-through font-semibold">
                    ₹{product.mrp.toLocaleString("en-IN")}
                  </span>
                )}
                {savings > 0 && (
                  <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-[#EAF7F1] text-[#24735A]">
                    Save ₹{savings.toLocaleString("en-IN")}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm sm:text-base text-[#5A4A66] leading-relaxed">
                {product.description}
              </p>

              {/* Delivery / Access Pill */}
              <div
                className={`mt-5 flex items-center gap-2.5 text-xs font-bold px-4 py-3 rounded-2xl ${
                  isDigital
                    ? "bg-[#EAF7F1] text-[#24735A]"
                    : "bg-[#FFF8E6] text-[#8A6410]"
                }`}
              >
                {isDigital ? (
                  <>
                    <Zap className="w-4 h-4 shrink-0" />
                    <span>Instant digital access right after payment — no shipping required.</span>
                  </>
                ) : isHybrid ? (
                  <>
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Course unlocks immediately; paperback books ship across India in 6–7 days.</span>
                  </>
                ) : (
                  <>
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>Ships across India in 6–7 days · Cash on Delivery available.</span>
                  </>
                )}
              </div>

              {/* Bundle Items */}
              {bundleItems.length > 0 && (
                <div className="mt-6 p-4 rounded-2xl bg-[#FFFAF6] border border-[#EFE5DF]">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#5A4369] mb-3">
                    <Package className="w-4 h-4 text-[#C2456A]" />
                    <span>Included in this Bundle ({bundleItems.length} items)</span>
                  </div>
                  <ul className="space-y-2">
                    {bundleItems.map((bi) => (
                      <li key={bi.slug} className="flex items-center justify-between text-sm">
                        <Link
                          href={getLocalizedLink(`/products/${bi.slug}`)}
                          className="font-bold text-[#2D1E36] hover:text-[#C2456A] transition-colors flex items-center gap-2"
                        >
                          <Check className="w-4 h-4 text-[#2F7F62]" />
                          <span>{bi.title}</span>
                        </Link>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-white border border-[#E6DCE4] text-[#6B5B7B]">
                          {formatProductBadgeLabel(bi.format)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Highlights */}
              {highlights.length > 0 && (
                <ul className="mt-6 space-y-2.5">
                  {highlights.map((h, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A3B54]">
                      <Check className="w-4 h-4 text-[#C2456A] mt-0.5 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Pair Book + Workbook Checkbox Option */}
              {isWorkbook && (
                <label
                  className={`mt-6 flex items-center gap-3.5 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    pairWithBook
                      ? "bg-[#FDF2F5] border-[#C2456A] shadow-sm"
                      : "bg-[#FFFAF6] border-[#E6DCE4] hover:border-[#C2456A]/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={pairWithBook}
                    onChange={(e) => setPairWithBook(e.target.checked)}
                    className="w-5 h-5 accent-[#C2456A] rounded cursor-pointer shrink-0"
                  />
                  <img
                    src={printBundleProduct?.imageUrl || "/Products/book+workbook.png"}
                    alt="Book + Workbook Paperback Reader Bundle"
                    className="w-14 h-12 object-contain shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#2D1E36]">
                        Pair with The Awkward Age Book
                      </span>
                      {pairSavings > 0 && (
                        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-[#EAF7F1] text-[#24735A]">
                          Save ₹{pairSavings.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B5B7B] mt-0.5">
                      Get the Paperback Reader Bundle (Book + Workbook) together for ₹
                      {bundlePrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-[#C2456A]">
                      +₹{pairAddonPrice.toLocaleString("en-IN")}
                    </div>
                    <div className="text-[11px] text-[#9E8DA8] line-through font-semibold">
                      ₹{bookPrice.toLocaleString("en-IN")}
                    </div>
                  </div>
                </label>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-[#EFE5DF] flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-3.5 px-6 rounded-full border-2 border-[#C2456A] text-[#C2456A] hover:bg-[#FDEFF0] font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{pairWithBook ? "Add Bundle to Cart" : "Add to Cart"}</span>
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#C2456A] hover:bg-[#a83658] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#C2456A]/20 transition-all cursor-pointer"
              >
                <span>
                  Buy Now · ₹
                  {(isWorkbook && pairWithBook ? bundlePrice : product.price).toLocaleString("en-IN")}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
