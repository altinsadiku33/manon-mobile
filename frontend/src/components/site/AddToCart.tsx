"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import type { Product } from "@/lib/types";

export default function AddToCart({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const disabled = product.stock <= 0;

  const onAdd = () => {
    if (disabled) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceCents: product.priceCents,
      imageUrl: product.images[0]?.url ?? "",
      quantity: 1,
      maxStock: product.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={onAdd}
        disabled={disabled}
        className="btn-primary w-full py-4 text-base disabled:cursor-not-allowed disabled:opacity-40"
      >
        {disabled ? "Out of stock" : added ? "Added ✓" : "Add to Bag"}
      </button>
      {!disabled && (
        <button
          onClick={() => {
            onAdd();
            router.push("/cart");
          }}
          className="btn-secondary w-full py-4 text-base"
        >
          Buy now
        </button>
      )}
    </div>
  );
}
