import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import ProductGallery from "@/components/site/ProductGallery";
import AddToCart from "@/components/site/AddToCart";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { getProductBySlug } from "@/lib/api";
import { buildImageUrl } from "@/lib/config";
import { formatEUR } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  try {
    const product = await getProductBySlug(params.slug);
    if (!product) return { title: "Product not found" };
    const image = product.images[0]?.url;
    return {
      title: product.name,
      description: product.description.slice(0, 160),
      openGraph: {
        title: product.name,
        description: product.description.slice(0, 160),
        images: image ? [buildImageUrl(image)] : undefined,
      },
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  let product;
  try {
    product = await getProductBySlug(params.slug);
  } catch {
    return (
      <div className="shell section text-center">
        <p className="text-mist">Unable to load product right now.</p>
      </div>
    );
  }
  if (!product) notFound();

  const specs = [
    { label: "Brand", value: product.brand },
    { label: "Storage", value: product.storage },
    { label: "RAM", value: product.ram },
    { label: "Color", value: product.color },
    { label: "Screen", value: product.screenSize },
    { label: "Battery", value: product.battery },
    {
      label: "Condition",
      value:
        product.condition.charAt(0) + product.condition.slice(1).toLowerCase(),
    },
  ].filter((s) => s.value);

  const waMessage = `Hi Manon, I'm interested in ${product.name} (${formatEUR(product.priceCents)}).`;

  return (
    <section className="section">
      <div className="shell">
        <nav className="mb-8 text-sm text-mist">
          <Link href="/shop" className="hover:text-ink">
            Shop
          </Link>{" "}
          / <span className="text-ink">{product.name}</span>
        </nav>
        <div className="grid gap-12 md:grid-cols-2">
          <ProductGallery images={product.images} name={product.name} />
          <div className="md:pt-4">
            <p className="eyebrow">{product.brand}</p>
            <h1 className="h2 mt-3">{product.name}</h1>
            <p className="mt-4 text-2xl font-medium text-ink">
              {formatEUR(product.priceCents)}
            </p>
            {product.stock > 0 ? (
              <p className="mt-2 text-sm text-mist">
                In stock — ships with cash on delivery.
              </p>
            ) : (
              <p className="mt-2 text-sm text-red-600">Currently out of stock.</p>
            )}

            <p className="mt-6 leading-relaxed text-ink/80">
              {product.description}
            </p>

            {specs.length > 0 && (
              <dl className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline">
                {specs.map((s) => (
                  <div
                    key={s.label}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                  >
                    <dt className="text-mist">{s.label}</dt>
                    <dd className="font-medium text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 space-y-3">
              <AddToCart product={product} />
              <WhatsAppButton variant="outline" message={waMessage} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
