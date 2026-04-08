import { API_URL } from "./config";
import type { DashboardStats, Order, Product } from "./types";

interface FetchOptions extends RequestInit {
  json?: unknown;
}

async function request<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const { json, headers, ...rest } = opts;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers ?? {}),
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* ignore */
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;

    // Auto-logout on expired / missing admin session when inside the admin UI.
    if (
      res.status === 401 &&
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/admin") &&
      window.location.pathname !== "/admin/login"
    ) {
      window.location.replace("/admin/login");
    }
    throw err;
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// Public
export const getProducts = (query?: {
  brand?: string;
  category?: string;
  condition?: string;
  featured?: boolean;
  q?: string;
  take?: number;
}): Promise<Product[]> => {
  const params = new URLSearchParams();
  if (query?.brand) params.set("brand", query.brand);
  if (query?.category) params.set("category", query.category);
  if (query?.condition) params.set("condition", query.condition);
  if (query?.featured !== undefined) params.set("featured", String(query.featured));
  if (query?.q) params.set("q", query.q);
  if (query?.take) params.set("take", String(query.take));
  const qs = params.toString();
  return fetch(`${API_URL}/api/products${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  }).then(async (res) => {
    if (!res.ok) throw new Error("Failed to load products");
    return res.json();
  });
};

export const getProductBySlug = async (slug: string): Promise<Product | null> => {
  const res = await fetch(`${API_URL}/api/products/${slug}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load product");
  return res.json();
};

export const getProductById = (id: string): Promise<Product> =>
  request<Product>(`/api/products/id/${id}`);

export const createOrder = (body: {
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes?: string;
  items: { productId: string; quantity: number }[];
}): Promise<{ id: string; totalCents: number; createdAt: string }> =>
  request("/api/orders", { method: "POST", json: body });

// Admin
export const adminLogin = (password: string): Promise<{ ok: true }> =>
  request("/api/admin/login", { method: "POST", json: { password } });

export const adminLogout = (): Promise<{ ok: true }> =>
  request("/api/admin/logout", { method: "POST" });

export const adminMe = (): Promise<{ ok: true; user: string }> =>
  request("/api/admin/me");

export const adminCreateProduct = (
  body: Partial<Product> & { images?: string[] }
): Promise<Product> =>
  request("/api/products", { method: "POST", json: body });

export const adminUpdateProduct = (
  id: string,
  body: Partial<Product> & { images?: string[] }
): Promise<Product> =>
  request(`/api/products/${id}`, { method: "PATCH", json: body });

export const adminDeleteProduct = (id: string): Promise<{ ok: true }> =>
  request(`/api/products/${id}`, { method: "DELETE" });

export const adminGetOrders = (): Promise<Order[]> =>
  request("/api/orders");

export const adminUpdateOrderStatus = (
  id: string,
  status: Order["status"]
): Promise<Order> =>
  request(`/api/orders/${id}`, { method: "PATCH", json: { status } });

export const adminGetStats = (): Promise<DashboardStats> =>
  request("/api/orders/stats/summary");

export const adminUploadImages = async (files: File[]): Promise<string[]> => {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Upload failed");
  }
  const data = (await res.json()) as { urls: string[] };
  return data.urls;
};
