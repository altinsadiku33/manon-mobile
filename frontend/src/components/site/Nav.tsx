"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { SHOP_NAME } from "@/lib/config";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const { itemCount, ready } = useCart();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/60 bg-white/80 backdrop-blur-xl">
      <div className="shell flex h-12 items-center justify-between">
        <Link
          href="/"
          className="text-base font-semibold tracking-tight text-ink"
        >
          {SHOP_NAME}.
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-ink/80 sm:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`transition hover:text-ink ${
                pathname === l.href ? "text-ink" : ""
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/cart"
          className="relative inline-flex items-center gap-1 text-sm text-ink/80 transition hover:text-ink"
          aria-label="Open cart"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 3h1.5l2.7 12.15a1.5 1.5 0 001.46 1.175h9.48a1.5 1.5 0 001.47-1.2L21 7.5H6"
            />
            <circle cx="9.5" cy="20" r="1.25" />
            <circle cx="17.5" cy="20" r="1.25" />
          </svg>
          <span>Bag</span>
          {ready && itemCount > 0 && (
            <span className="ml-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-medium text-white">
              {itemCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
