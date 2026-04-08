import type { Metadata } from "next";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import { SHOP_NAME, WHATSAPP_NUMBER } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Manon on WhatsApp. We reply within minutes.",
};

export default function ContactPage() {
  return (
    <section className="section">
      <div className="shell grid gap-12 md:grid-cols-2">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="h2 mt-3">Let&apos;s talk.</h1>
          <p className="mt-5 max-w-md text-lg text-mist">
            The fastest way to reach {SHOP_NAME} is on WhatsApp. Ask us about a
            phone, pricing, or delivery. We usually reply within minutes.
          </p>

          <div className="mt-8">
            <WhatsAppButton
              variant="inline"
              message={`Hi ${SHOP_NAME}, I'd like to get in touch.`}
            >
              Chat on WhatsApp
            </WhatsAppButton>
          </div>

          <div className="mt-12 space-y-3 text-sm">
            <div>
              <p className="text-mist">WhatsApp</p>
              <p className="text-ink">{WHATSAPP_NUMBER}</p>
            </div>
            <div>
              <p className="text-mist">Payment</p>
              <p className="text-ink">Cash on delivery</p>
            </div>
            <div>
              <p className="text-mist">Support hours</p>
              <p className="text-ink">Every day · 9:00 – 21:00</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-cloud p-10">
          <h2 className="text-xl font-semibold">How ordering works</h2>
          <ol className="mt-6 space-y-5 text-sm text-ink/80">
            <li>
              <span className="font-medium text-ink">1. Choose your phone.</span>{" "}
              Browse the shop and add what you like to your bag.
            </li>
            <li>
              <span className="font-medium text-ink">2. Checkout.</span>{" "}
              Enter your name, phone, and address. No payment online.
            </li>
            <li>
              <span className="font-medium text-ink">3. We confirm.</span>{" "}
              We&apos;ll call or message you to confirm your order.
            </li>
            <li>
              <span className="font-medium text-ink">4. Delivery & pay.</span>{" "}
              Receive your phone and pay the courier in cash.
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
