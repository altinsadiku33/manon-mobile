"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminGetStats } from "@/lib/api";
import { formatEUR } from "@/lib/format";
import type { DashboardStats } from "@/lib/types";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminGetStats()
      .then(setStats)
      .catch((e) => setError((e as Error).message));
  }, []);

  const cards = [
    {
      label: "Total products",
      value: stats ? String(stats.totalProducts) : "—",
      href: "/admin/products",
    },
    {
      label: "Low stock (≤ 3)",
      value: stats ? String(stats.lowStock) : "—",
      href: "/admin/products",
    },
    {
      label: "Pending orders",
      value: stats ? String(stats.pendingOrders) : "—",
      href: "/admin/orders",
    },
    {
      label: "Revenue this month",
      value: stats ? formatEUR(stats.monthRevenueCents) : "—",
      href: "/admin/orders",
    },
  ];

  return (
    <div>
      <header className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-mist">At a glance overview of your shop.</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + New product
        </Link>
      </header>

      {error && (
        <p className="mb-6 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-3xl bg-white p-6 transition hover:bg-white/70"
          >
            <p className="text-xs uppercase tracking-wide text-mist">
              {c.label}
            </p>
            <p className="mt-3 text-3xl font-semibold">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-3xl bg-white p-8">
        <h2 className="text-lg font-semibold">Quick links</h2>
        <ul className="mt-4 space-y-2 text-sm">
          <li>
            <Link href="/admin/products" className="link-underline">
              Manage products →
            </Link>
          </li>
          <li>
            <Link href="/admin/orders" className="link-underline">
              View orders →
            </Link>
          </li>
          <li>
            <Link href="/" className="link-underline">
              View public site →
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
