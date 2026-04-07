import Link from "next/link";
import Image from "next/image";
import { buildImageUrl } from "@/lib/config";
import { formatEUR } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images[0]?.url;
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col rounded-3xl bg-cloud p-8 transition hover:bg-cloud/70"
    >
      <div className="relative mx-auto mb-6 aspect-square w-full max-w-[260px]">
        {image ? (
          <Image
            src={buildImageUrl(image)}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 80vw, 260px"
            className="object-contain transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-2xl bg-white text-xs text-mist">
            No image
          </div>
        )}
      </div>
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.14em] text-mist">
          {product.brand}
        </p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">
          {product.name}
        </h3>
        <p className="mt-1 text-sm text-mist">
          {[product.storage, product.color].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-4 text-base font-medium text-ink">
          {formatEUR(product.priceCents)}
        </p>
        {product.condition !== "NEW" && (
          <span className="mt-2 inline-block rounded-full border border-hairline px-3 py-0.5 text-[11px] uppercase tracking-wider text-mist">
            {product.condition.toLowerCase()}
          </span>
        )}
      </div>
    </Link>
  );
}
