import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/site/ProductCard";
import { getProducts } from "@/lib/api";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse the Manon collection of smartphones.",
};

export const dynamic = "force-dynamic";

interface Search {
  brand?: string;
  category?: string;
  condition?: string;
  q?: string;
}

const brands = ["Apple", "Samsung", "Google", "Xiaomi"];
const conditions = [
  { value: "NEW", label: "New" },
  { value: "REFURBISHED", label: "Refurbished" },
  { value: "USED", label: "Used" },
];

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Search;
}) {
  let products: Product[] = [];
  try {
    products = await getProducts({
      brand: searchParams.brand,
      category: searchParams.category,
      condition: searchParams.condition,
      q: searchParams.q,
    });
  } catch {
    /* ignore */
  }

  const buildHref = (params: Partial<Search>) => {
    const merged = { ...searchParams, ...params };
    const clean = Object.fromEntries(
      Object.entries(merged).filter(([, v]) => v && v !== "")
    );
    const qs = new URLSearchParams(clean as Record<string, string>).toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };

  return (
    <section className="section">
      <div className="shell">
        <header className="mb-12 text-center">
          <p className="eyebrow">Shop</p>
          <h1 className="h2 mt-3">Find your next phone.</h1>
          <p className="mx-auto mt-4 max-w-xl text-mist">
            Browse our full collection. Filter by brand or condition.
          </p>
        </header>

        <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
          <Link
            href={buildHref({ brand: undefined })}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              !searchParams.brand
                ? "border-ink bg-ink text-white"
                : "border-hairline text-mist hover:border-ink/40 hover:text-ink"
            }`}
          >
            All brands
          </Link>
          {brands.map((b) => (
            <Link
              key={b}
              href={buildHref({ brand: b })}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                searchParams.brand === b
                  ? "border-ink bg-ink text-white"
                  : "border-hairline text-mist hover:border-ink/40 hover:text-ink"
              }`}
            >
              {b}
            </Link>
          ))}
          <span className="mx-2 h-4 w-px bg-hairline" />
          <Link
            href={buildHref({ condition: undefined })}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              !searchParams.condition
                ? "border-ink bg-ink text-white"
                : "border-hairline text-mist hover:border-ink/40 hover:text-ink"
            }`}
          >
            Any condition
          </Link>
          {conditions.map((c) => (
            <Link
              key={c.value}
              href={buildHref({ condition: c.value })}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                searchParams.condition === c.value
                  ? "border-ink bg-ink text-white"
                  : "border-hairline text-mist hover:border-ink/40 hover:text-ink"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl bg-cloud p-14 text-center text-mist">
            No products match your filters.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
