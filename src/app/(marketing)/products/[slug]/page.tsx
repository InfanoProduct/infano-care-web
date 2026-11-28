import React from "react";
import type { Metadata } from "next";
import { ProductDetailClient } from "./ProductDetailClient";

export const metadata: Metadata = {
  title: "Product Details | Infano Care",
  description:
    "Explore Infano Care books, interactive eBooks, expert courses, and value bundles for growing girls.",
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
