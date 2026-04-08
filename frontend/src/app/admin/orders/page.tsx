"use client";

import { Fragment, useEffect, useState } from "react";
import { adminGetOrders, adminUpdateOrderStatus } from "@/lib/api";
import { formatEUR } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "FULFILLED",
  "CANCELLED",
];

const statusBadge = (status: OrderStatus) => {
  const map: Record<OrderStatus, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    FULFILLED: "bg-green-100 text-green-800",
    CANCELLED: "bg-gray-200 text-gray-600",
  };
  return `rounded-full px-2 py-0.5 text-xs font-medium ${map[status]}`;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    adminGetOrders()
      .then(setOrders)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: OrderStatus) => {
    try {
      const updated = await adminUpdateOrderStatus(id, status);
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const downloadCsv = () => {
    // Prevent CSV injection: prefix any cell that starts with a formula
    // trigger character (= + - @ \t \r) so spreadsheet apps don't execute it.
    const escapeCell = (cell: unknown): string => {
      let value = String(cell ?? "");
      if (/^[=+\-@\t\r]/.test(value)) {
        value = `'${value}`;
      }
      if (value.includes(",") || value.includes('"') || value.includes("\n")) {
        value = `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };

    const rows = [
      [
        "Order ID",
        "Date",
        "Customer",
        "Phone",
        "Address",
        "City",
        "Status",
        "Total (EUR)",
        "Items",
      ],
      ...orders.map((o) => [
        o.id,
        new Date(o.createdAt).toISOString(),
        o.customerName,
        o.customerPhone,
        o.address,
        o.city,
        o.status,
        (o.totalCents / 100).toFixed(2),
        o.items
          .map((i) => `${i.nameSnapshot} x${i.quantity}`)
          .join(" | "),
      ]),
    ];
    const csv = rows.map((r) => r.map(escapeCell).join(",")).join("\r\n");

    // Prepend UTF-8 BOM so Excel detects encoding correctly.
    const blob = new Blob(["\ufeff", csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `manon-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="text-sm text-mist">
            {orders.length} total · cash on delivery
          </p>
        </div>
        {orders.length > 0 && (
          <button onClick={downloadCsv} className="btn-secondary">
            Export CSV
          </button>
        )}
      </header>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-hairline text-left text-xs uppercase tracking-wide text-mist">
            <tr>
              <th className="w-10 px-3 py-4" aria-label="Expand" />
              <th className="px-5 py-4">Order</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Total</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-mist">
                  Loading…
                </td>
              </tr>
            )}
            {!loading && orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-mist">
                  No orders yet.
                </td>
              </tr>
            )}
            {orders.map((o) => {
              const isOpen = expanded === o.id;
              return (
                <Fragment key={o.id}>
                  <tr className="hover:bg-cloud/50">
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : o.id)}
                        aria-expanded={isOpen}
                        aria-controls={`order-${o.id}-details`}
                        aria-label={
                          isOpen ? "Hide order details" : "Show order details"
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline text-mist transition hover:border-ink hover:text-ink"
                      >
                        <span
                          className={`inline-block transition-transform ${
                            isOpen ? "rotate-90" : ""
                          }`}
                        >
                          ›
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs text-mist">
                        {o.id.slice(0, 10)}…
                      </p>
                      <p className="text-xs text-mist">
                        {new Date(o.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{o.customerName}</p>
                      <p className="text-xs text-mist">{o.customerPhone}</p>
                    </td>
                    <td className="px-5 py-4 font-medium">
                      {formatEUR(o.totalCents)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={statusBadge(o.status)}>{o.status}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <label className="sr-only" htmlFor={`status-${o.id}`}>
                        Order status
                      </label>
                      <select
                        id={`status-${o.id}`}
                        value={o.status}
                        onChange={(e) =>
                          updateStatus(o.id, e.target.value as OrderStatus)
                        }
                        className="rounded-full border border-hairline bg-white px-3 py-1 text-xs outline-none focus:border-ink"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr id={`order-${o.id}-details`} className="bg-cloud/50">
                      <td colSpan={6} className="px-5 py-5">
                        <div className="grid gap-6 md:grid-cols-2">
                          <div>
                            <h3 className="text-xs uppercase tracking-wider text-mist">
                              Delivery
                            </h3>
                            <p className="mt-2 text-sm">{o.address}</p>
                            <p className="text-sm">{o.city}</p>
                            {o.notes && (
                              <p className="mt-2 text-sm text-mist">
                                Notes: {o.notes}
                              </p>
                            )}
                          </div>
                          <div>
                            <h3 className="text-xs uppercase tracking-wider text-mist">
                              Items
                            </h3>
                            <ul className="mt-2 space-y-1 text-sm">
                              {o.items.map((i) => (
                                <li
                                  key={i.id}
                                  className="flex justify-between gap-4"
                                >
                                  <span>
                                    {i.nameSnapshot} × {i.quantity}
                                  </span>
                                  <span>
                                    {formatEUR(i.priceAtPurchase * i.quantity)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
