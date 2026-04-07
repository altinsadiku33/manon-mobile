"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import { adminCreateProduct, adminUpdateProduct, adminUploadImages } from "@/lib/api";
import { buildImageUrl } from "@/lib/config";
import type { Product } from "@/lib/types";

interface Props {
  initial?: Product;
}

const emptyState = {
  name: "",
  brand: "Apple",
  category: "iPhone",
  condition: "NEW" as Product["condition"],
  priceEuros: "",
  description: "",
  storage: "",
  ram: "",
  color: "",
  screenSize: "",
  battery: "",
  stock: "0",
  featured: false,
};

export default function ProductForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name,
          brand: initial.brand,
          category: initial.category,
          condition: initial.condition,
          priceEuros: (initial.priceCents / 100).toFixed(2),
          description: initial.description,
          storage: initial.storage ?? "",
          ram: initial.ram ?? "",
          color: initial.color ?? "",
          screenSize: initial.screenSize ?? "",
          battery: initial.battery ?? "",
          stock: String(initial.stock),
          featured: initial.featured,
        }
      : emptyState
  );
  const [images, setImages] = useState<string[]>(
    initial ? initial.images.map((i) => i.url) : []
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => setForm((f) => ({ ...f, [key]: value }));

  const onUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const urls = await adminUploadImages(Array.from(files));
      setImages((prev) => [...prev, ...urls]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) =>
    setImages((prev) => prev.filter((u) => u !== url));

  const moveImage = (index: number, dir: -1 | 1) => {
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const priceCents = Math.round(parseFloat(form.priceEuros) * 100);
      if (Number.isNaN(priceCents) || priceCents < 0) {
        throw new Error("Price must be a valid number");
      }
      const payload = {
        name: form.name,
        brand: form.brand,
        category: form.category,
        condition: form.condition,
        priceCents,
        description: form.description,
        storage: form.storage || null,
        ram: form.ram || null,
        color: form.color || null,
        screenSize: form.screenSize || null,
        battery: form.battery || null,
        stock: parseInt(form.stock, 10) || 0,
        featured: form.featured,
        images,
      };

      if (initial) {
        await adminUpdateProduct(initial.id, payload);
      } else {
        await adminCreateProduct(payload);
      }
      router.push("/admin/products");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <section className="rounded-3xl bg-white p-8">
        <h2 className="text-lg font-semibold">Basics</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Name" required>
            <input
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              required
              className={inputCls}
            />
          </Field>
          <Field label="Brand" required>
            <input
              value={form.brand}
              onChange={(e) => setField("brand", e.target.value)}
              required
              className={inputCls}
            />
          </Field>
          <Field label="Category" required>
            <input
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
              required
              placeholder="iPhone, Samsung, Accessories…"
              className={inputCls}
            />
          </Field>
          <Field label="Condition">
            <select
              value={form.condition}
              onChange={(e) =>
                setField("condition", e.target.value as Product["condition"])
              }
              className={inputCls}
            >
              <option value="NEW">New</option>
              <option value="REFURBISHED">Refurbished</option>
              <option value="USED">Used</option>
            </select>
          </Field>
          <Field label="Price (EUR)" required>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.priceEuros}
              onChange={(e) => setField("priceEuros", e.target.value)}
              required
              className={inputCls}
            />
          </Field>
          <Field label="Stock" required>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setField("stock", e.target.value)}
              required
              className={inputCls}
            />
          </Field>
        </div>

        <Field label="Description" className="mt-5">
          <textarea
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            rows={4}
            required
            className={inputCls}
          />
        </Field>

        <label className="mt-5 flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setField("featured", e.target.checked)}
            className="h-4 w-4"
          />
          Feature on homepage
        </label>
      </section>

      <section className="rounded-3xl bg-white p-8">
        <h2 className="text-lg font-semibold">Specs</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Storage">
            <input
              value={form.storage}
              onChange={(e) => setField("storage", e.target.value)}
              placeholder="256GB"
              className={inputCls}
            />
          </Field>
          <Field label="RAM">
            <input
              value={form.ram}
              onChange={(e) => setField("ram", e.target.value)}
              placeholder="8GB"
              className={inputCls}
            />
          </Field>
          <Field label="Color">
            <input
              value={form.color}
              onChange={(e) => setField("color", e.target.value)}
              placeholder="Midnight"
              className={inputCls}
            />
          </Field>
          <Field label="Screen size">
            <input
              value={form.screenSize}
              onChange={(e) => setField("screenSize", e.target.value)}
              placeholder={`6.1"`}
              className={inputCls}
            />
          </Field>
          <Field label="Battery">
            <input
              value={form.battery}
              onChange={(e) => setField("battery", e.target.value)}
              placeholder="3279 mAh"
              className={inputCls}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-8">
        <h2 className="text-lg font-semibold">Images</h2>
        <p className="mt-1 text-sm text-mist">
          Upload one or more product photos. The first image is the main one.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((url, i) => (
            <div
              key={url}
              className="group relative aspect-square overflow-hidden rounded-2xl bg-cloud"
            >
              <Image
                src={buildImageUrl(url)}
                alt=""
                fill
                sizes="150px"
                className="object-contain p-2"
              />
              <div className="absolute inset-0 flex flex-col items-end justify-between p-2 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  className="rounded-full bg-white/90 px-2 py-0.5 text-xs text-red-600 shadow"
                >
                  Remove
                </button>
                <div className="flex gap-1 self-center">
                  <button
                    type="button"
                    onClick={() => moveImage(i, -1)}
                    className="rounded-full bg-white/90 px-2 py-0.5 text-xs shadow"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(i, 1)}
                    className="rounded-full bg-white/90 px-2 py-0.5 text-xs shadow"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          ))}
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-2xl border border-dashed border-hairline text-sm text-mist hover:border-ink hover:text-ink">
            {uploading ? "Uploading…" : "+ Upload"}
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => onUpload(e.target.files)}
            />
          </label>
        </div>
      </section>

      {error && (
        <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary disabled:opacity-50"
        >
          {submitting ? "Saving…" : initial ? "Save changes" : "Create product"}
        </button>
      </div>
    </form>
  );
}

const inputCls =
  "w-full rounded-2xl border border-hairline bg-white px-4 py-3 text-sm outline-none transition focus:border-ink";

function Field({
  label,
  children,
  required,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm text-mist">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
    </div>
  );
}
