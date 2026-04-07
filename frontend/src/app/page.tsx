import Link from "next/link";
import Hero from "@/components/site/Hero";
import ProductCard from "@/components/site/ProductCard";
import { getProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products = [] as Awaited<ReturnType<typeof getProducts>>;
  try {
    products = await getProducts({ featured: true, take: 4 });
  } catch {
    // backend not available — show empty state
  }

  const hero = products[0];
  const grid = products.slice(0, 4);

  return (
    <>
      <Hero product={hero} />

      <section className="section">
        <div className="shell">
          <div className="mb-12 text-center">
            <p className="eyebrow">Featured</p>
            <h2 className="h2 mt-3">The latest lineup.</h2>
            <p className="mx-auto mt-4 max-w-xl text-mist">
              Everything you need to stay connected, create, and capture
              moments — all handpicked by us.
            </p>
          </div>
          {grid.length === 0 ? (
            <div className="rounded-3xl bg-cloud p-14 text-center text-mist">
              Products will appear here once added from the CRM.
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {grid.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <div className="mt-12 text-center">
            <Link href="/shop" className="btn-secondary">
              View all phones
            </Link>
          </div>
        </div>
      </section>

      <section className="section bg-cloud">
        <div className="shell grid gap-10 md:grid-cols-3">
          {[
            {
              title: "Cash on delivery",
              body: "Pay only when you receive your phone. No surprises.",
            },
            {
              title: "Chat directly",
              body: "Talk to us on WhatsApp for any question, any time.",
            },
            {
              title: "Handpicked quality",
              body: "Every phone is inspected and tested before it ships.",
            },
          ].map((f) => (
            <div key={f.title} className="rounded-3xl bg-white p-8">
              <h3 className="h3">{f.title}</h3>
              <p className="mt-2 text-mist">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
