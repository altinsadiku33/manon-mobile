"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { buildImageUrl } from "@/lib/config";
import { formatEUR } from "@/lib/format";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalCents, ready } = useCart();

  if (!ready) {
    return <div className="shell section text-center text-mist">Loading…</div>;
  }

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="shell max-w-xl text-center">
          <h1 className="h2">Your bag is empty.</h1>
          <p className="mt-4 text-mist">
            Browse our lineup and add something you love.
          </p>
          <Link href="/shop" className="btn-primary mt-8">
            Start shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="shell max-w-3xl">
        <h1 className="h2 text-center">Your bag.</h1>
        <p className="mt-3 text-center text-mist">
          Review your items and proceed to cash on delivery.
        </p>

        <ul className="mt-12 divide-y divide-hairline">
          {items.map((item) => (
            <li key={item.productId} className="flex gap-5 py-6">
              <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl bg-cloud">
                {item.imageUrl && (
                  <Image
                    src={buildImageUrl(item.imageUrl)}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-contain p-2"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <Link
                      href={`/shop/${item.slug}`}
                      className="text-base font-medium text-ink hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-mist">
                      {formatEUR(item.priceCents)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-ink">
                    {formatEUR(item.priceCents * item.quantity)}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="h-8 w-8 rounded-full border border-hairline text-sm hover:border-ink"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      disabled={item.quantity >= item.maxStock}
                      className="h-8 w-8 rounded-full border border-hairline text-sm hover:border-ink disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="text-xs text-mist hover:text-ink"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-3xl bg-cloud p-8">
          <div className="flex items-center justify-between text-base">
            <span className="text-mist">Subtotal</span>
            <span className="font-medium">{formatEUR(totalCents)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-base">
            <span className="text-mist">Shipping</span>
            <span className="text-mist">Calculated on delivery</span>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-hairline pt-6 text-lg">
            <span className="font-medium">Total</span>
            <span className="font-semibold">{formatEUR(totalCents)}</span>
          </div>
          <Link href="/checkout" className="btn-primary mt-6 w-full py-4 text-base">
            Checkout (Cash on delivery)
          </Link>
        </div>
      </div>
    </section>
  );
}
