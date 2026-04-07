"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { adminDeleteProduct, getProducts } from "@/lib/api";
import { buildImageUrl } from "@/lib/config";
import { formatEUR } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    getProducts()
      .then((data) => {
        setProducts(data);
        setError(null);
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    if (!q) return products;
    const needle = q.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.brand.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle)
    );
  }, [products, q]);

  const onDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await adminDeleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-sm text-mist">
            {products.length} total · {filtered.length} shown
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + New product
        </Link>
      </header>

      <div className="mb-6">
        <input
          placeholder="Search by name, brand, or category…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full max-w-sm rounded-2xl border border-hairline bg-white px-4 py-3 text-sm outline-none focus:border-ink"
        />
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-xs uppercase tracking-wide text-mist">
            <tr>
              <th className="px-5 py-4">Product</th>
              <th className="px-5 py-4">Brand</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Stock</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-mist">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-mist">
                  No products yet.
                </td>
              </tr>
            )}
            {filtered.map((p) => {
              const img = p.images[0]?.url;
              const lowStock = p.stock <= 3;
              return (
                <tr key={p.id} className="hover:bg-cloud/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-cloud">
                        {img && (
                          <Image
                            src={buildImageUrl(img)}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-contain p-1"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-ink">{p.name}</p>
                        <p className="text-xs text-mist">{p.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-mist">{p.brand}</td>
                  <td className="px-5 py-4">{formatEUR(p.priceCents)}</td>
                  <td className="px-5 py-4">
                    {lowStock ? (
                      <span className="inline-block rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
                        {p.stock} left
                      </span>
                    ) : (
                      <span>{p.stock}</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {p.featured && (
                      <span className="rounded-full bg-ink px-2 py-0.5 text-xs text-white">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="rounded-full border border-hairline px-3 py-1 text-xs hover:border-ink"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => onDelete(p.id, p.name)}
                        className="rounded-full border border-hairline px-3 py-1 text-xs text-red-600 hover:border-red-400"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
