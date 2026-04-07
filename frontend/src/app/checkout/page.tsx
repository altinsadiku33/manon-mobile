"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { formatEUR } from "@/lib/format";
import { createOrder } from "@/lib/api";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalCents, clear, ready } = useCart();
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    address: "",
    city: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) {
    return <div className="shell section text-center text-mist">Loading…</div>;
  }

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="shell max-w-xl text-center">
          <h1 className="h2">Your bag is empty.</h1>
          <Link href="/shop" className="btn-primary mt-8">
            Browse phones
          </Link>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        address: form.address,
        city: form.city,
        notes: form.notes || undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      clear();
      router.push(`/checkout/success?order=${order.id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const onChange = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [field]: e.target.value });

  return (
    <section className="section">
      <div className="shell grid gap-12 md:grid-cols-[1fr_380px]">
        <form onSubmit={handleSubmit} className="max-w-xl">
          <h1 className="h2">Checkout.</h1>
          <p className="mt-3 text-mist">
            Pay in cash when your order arrives. We&apos;ll confirm by phone
            within a few hours.
          </p>

          <div className="mt-10 space-y-5">
            <Field
              label="Full name"
              value={form.customerName}
              onChange={onChange("customerName")}
              required
            />
            <Field
              label="Phone number"
              value={form.customerPhone}
              onChange={onChange("customerPhone")}
              required
              type="tel"
              placeholder="+383 …"
            />
            <Field
              label="Address"
              value={form.address}
              onChange={onChange("address")}
              required
            />
            <Field
              label="City"
              value={form.city}
              onChange={onChange("city")}
              required
            />
            <div>
              <label className="mb-1 block text-sm text-mist">
                Notes (optional)
              </label>
              <textarea
                value={form.notes}
                onChange={onChange("notes")}
                rows={3}
                className="w-full rounded-2xl border border-hairline bg-white px-4 py-3 text-sm outline-none transition focus:border-ink"
              />
            </div>
          </div>

          {error && (
            <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-8 w-full py-4 text-base disabled:opacity-50"
          >
            {submitting ? "Placing order…" : "Place order — Cash on delivery"}
          </button>
        </form>

        <aside className="h-fit rounded-3xl bg-cloud p-8">
          <h2 className="text-lg font-medium">Order summary</h2>
          <ul className="mt-6 space-y-4 text-sm">
            {items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{i.name}</p>
                  <p className="text-mist">Qty {i.quantity}</p>
                </div>
                <p className="whitespace-nowrap">
                  {formatEUR(i.priceCents * i.quantity)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-hairline pt-4 text-sm">
            <div className="flex justify-between text-mist">
              <span>Subtotal</span>
              <span>{formatEUR(totalCents)}</span>
            </div>
            <div className="mt-1 flex justify-between text-mist">
              <span>Shipping</span>
              <span>On delivery</span>
            </div>
            <div className="mt-3 flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>{formatEUR(totalCents)}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Field({
  label,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-mist">{label}</label>
      <input
        {...rest}
        className="w-full rounded-2xl border border-hairline bg-white px-4 py-3 text-sm outline-none transition focus:border-ink"
      />
    </div>
  );
}
