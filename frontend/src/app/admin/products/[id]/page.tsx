"use client";

import { useEffect, useState } from "react";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProductById(params.id)
      .then(setProduct)
      .catch((e) => setError((e as Error).message));
  }, [params.id]);

  if (error) {
    return (
      <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}</p>
    );
  }
  if (!product) {
    return <p className="text-mist">Loading…</p>;
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">Edit product</h1>
        <p className="text-sm text-mist">{product.name}</p>
      </header>
      <ProductForm initial={product} />
    </div>
  );
}
