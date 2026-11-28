"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Sparkles, Truck } from "lucide-react";
import { useCartStore, cartRequiresShipping, getBundleItemsForCartItem, formatProductBadgeLabel } from "@/store/cart-store";
import { useRegion } from "@/hooks/use-region";

export function CartDrawer() {
  const { items, isCartOpen, closeCart, updateQuantity, removeItem } = useCartStore();
  const { getLocalizedLink } = useRegion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isCartOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const needsShipping = cartRequiresShipping(items);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer */}
      <aside className="relative z-10 w-full max-w-md bg-[#FFFAF6] h-full shadow-2xl flex flex-col border-l border-[#EFE5DF]">
        <div className="px-6 py-5 border-b border-[#EFE5DF] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C2456A]" />
            <h2 className="text-lg font-extrabold text-[#2D1E36]">
              Your Cart ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
            className="p-2 rounded-full hover:bg-[#F7EFF4] text-[#6B5B7B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#FDEFF0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#C2456A]" />
              </div>
              <p className="text-base font-bold text-[#2D1E36] mb-1">Your cart is empty</p>
              <p className="text-sm text-[#6B5B7B] mb-6 max-w-xs">
                Explore our books, interactive eBooks, HerNext course, and value bundles.
              </p>
              <Link
                href={getLocalizedLink("/all-products")}
                onClick={closeCart}
                className="px-6 py-3 rounded-full bg-[#C2456A] text-white text-sm font-bold hover:bg-[#a83658] transition-colors"
              >
                Browse All Products
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const includedItems = getBundleItemsForCartItem(item);
              return (
                <div
                  key={item.productId}
                  className="bg-white rounded-2xl p-4 border border-[#EFE5DF] flex gap-3.5 shadow-xs"
                >
                  <div className="w-16 h-20 rounded-xl bg-[#F8F3F6] overflow-hidden shrink-0 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-[#C2456A]/50" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1 ${
                            item.format === "DIGITAL"
                              ? "bg-[#E6F4FE] text-[#1E6BA8]"
                              : item.format === "HYBRID"
                              ? "bg-[#FDEFF0] text-[#A8365A]"
                              : "bg-[#FFF4C7] text-[#8A6410]"
                          }`}
                        >
                          {formatProductBadgeLabel(item.format)}
                        </span>
                        <Link
                          href={getLocalizedLink(`/products/${item.slug}`)}
                          onClick={closeCart}
                          className="block text-sm font-bold text-[#2D1E36] hover:text-[#C2456A] truncate"
                        >
                          {item.title}
                        </Link>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#9E8DA8] hover:text-red-500 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {includedItems.length > 0 && (
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#5A4A66] bg-[#FFFAF6] rounded-lg px-2.5 py-1.5 border border-[#EFE5DF]">
                        {includedItems.map((bi) => (
                          <li key={bi.slug} className="truncate">
                            • {bi.title}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E6DCE4] rounded-full bg-[#FFFAF6]">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-[#5A4369] hover:text-[#C2456A]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#2D1E36]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-[#5A4369] hover:text-[#C2456A]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#2D1E36]">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#EFE5DF] space-y-4">
            <div
              className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl ${
                needsShipping
                  ? "bg-[#FFF8E6] text-[#8A6410]"
                  : "bg-[#EAF7F1] text-[#24735A]"
              }`}
            >
              {needsShipping ? (
                <>
                  <Truck className="w-4 h-4 shrink-0" />
                  <span>Includes physical items — shipping address collected at checkout</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>100% digital order — instant access, no shipping needed</span>
                </>
              )}
            </div>

            <div className="flex items-center justify-between text-base font-extrabold text-[#2D1E36]">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>

            <Link
              href={getLocalizedLink("/checkout")}
              onClick={closeCart}
              className="w-full py-3.5 px-6 rounded-full bg-[#C2456A] hover:bg-[#a83658] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-[#C2456A]/20 transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
