"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminLogout, adminMe } from "@/lib/api";
import { SHOP_NAME } from "@/lib/config";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "ok" | "anon">("loading");
  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    let cancelled = false;
    if (isLogin) {
      setStatus("ok");
      return;
    }
    adminMe()
      .then(() => !cancelled && setStatus("ok"))
      .catch(() => {
        if (!cancelled) {
          setStatus("anon");
          router.replace("/admin/login");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, isLogin, router]);

  if (isLogin) {
    return (
      <div className="min-h-screen bg-cloud">
        <div className="shell py-20">{children}</div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cloud text-mist">
        Loading…
      </div>
    );
  }

  if (status === "anon") return null;

  const handleLogout = async () => {
    await adminLogout().catch(() => null);
    router.replace("/admin/login");
  };

  return (
    <div className="min-h-screen bg-cloud">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-60 border-r border-hairline bg-white p-6 md:block">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-ink"
          >
            {SHOP_NAME}.
          </Link>
          <p className="mt-1 text-xs text-mist">Admin</p>
          <nav className="mt-10 space-y-1">
            {nav.map((n) => {
              const active =
                pathname === n.href ||
                (n.href !== "/admin" && pathname?.startsWith(n.href));
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`block rounded-xl px-3 py-2 text-sm transition ${
                    active
                      ? "bg-ink text-white"
                      : "text-ink/70 hover:bg-cloud"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={handleLogout}
            className="mt-10 text-xs text-mist hover:text-ink"
          >
            Log out
          </button>
        </aside>
        <main className="flex-1 p-6 md:p-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
