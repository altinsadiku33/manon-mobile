"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOP_NAME, WHATSAPP_NUMBER, whatsappLink } from "@/lib/config";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-24 border-t border-hairline/60 bg-cloud">
      <div className="shell grid gap-10 py-14 sm:grid-cols-4">
        <div>
          <div className="text-base font-semibold tracking-tight text-ink">
            {SHOP_NAME}.
          </div>
          <p className="mt-3 max-w-xs text-sm text-mist">
            Phones you love, delivered to your door. Cash on delivery
            throughout the country.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-ink">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            <li>
              <Link href="/shop" className="hover:text-ink">
                All phones
              </Link>
            </li>
            <li>
              <Link href="/shop?brand=Apple" className="hover:text-ink">
                iPhone
              </Link>
            </li>
            <li>
              <Link href="/shop?brand=Samsung" className="hover:text-ink">
                Samsung
              </Link>
            </li>
            <li>
              <Link
                href="/shop?condition=REFURBISHED"
                className="hover:text-ink"
              >
                Refurbished
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium text-ink">Support</h4>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            <li>
              <Link href="/contact" className="hover:text-ink">
                Contact us
              </Link>
            </li>
            <li>
              <a
                href={whatsappLink("Hi Manon, I have a question.")}
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink"
              >
                WhatsApp
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium text-ink">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-mist">
            <li>{WHATSAPP_NUMBER}</li>
            <li>Cash on delivery</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-hairline/60">
        <div className="shell flex flex-col items-start justify-between gap-2 py-6 text-xs text-mist sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SHOP_NAME}. All rights reserved.
            <span className="mx-2 text-hairline">·</span>
            Developed by{" "}
            <span className="font-medium text-ink/80">A Solution LLC</span>
          </p>
          <Link href="/admin/login" className="hover:text-ink">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
