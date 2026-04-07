import Link from "next/link";
import WhatsAppButton from "@/components/site/WhatsAppButton";

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const orderId = searchParams.order ?? "";
  const message = orderId
    ? `Hi Manon, I just placed order #${orderId}. Please confirm.`
    : "Hi Manon, I just placed an order. Please confirm.";

  return (
    <section className="section">
      <div className="shell max-w-xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ink text-white">
          <svg
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 className="h2">Order received.</h1>
        <p className="mt-4 text-mist">
          Thanks for shopping with Manon. We&apos;ll call you shortly to
          confirm your cash-on-delivery order.
        </p>
        {orderId && (
          <p className="mt-6 text-sm text-mist">
            Reference: <span className="font-mono text-ink">{orderId}</span>
          </p>
        )}
        <div className="mt-10 flex flex-col items-center gap-3">
          <WhatsAppButton variant="inline" message={message}>
            Confirm on WhatsApp
          </WhatsAppButton>
          <Link href="/shop" className="btn-ghost">
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}
