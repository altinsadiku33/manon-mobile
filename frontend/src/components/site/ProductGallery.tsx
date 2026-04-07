"use client";

import Image from "next/image";
import { useState } from "react";
import { buildImageUrl } from "@/lib/config";
import type { ProductImage } from "@/lib/types";

export default function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div>
      <div className="relative mx-auto flex aspect-square w-full max-w-[520px] items-center justify-center rounded-3xl bg-cloud">
        {current ? (
          <Image
            src={buildImageUrl(current.url)}
            alt={name}
            fill
            sizes="(max-width: 768px) 90vw, 520px"
            className="object-contain p-8"
            priority
          />
        ) : (
          <div className="text-sm text-mist">No image</div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 overflow-hidden rounded-xl bg-cloud transition ${
                i === active
                  ? "ring-2 ring-ink ring-offset-2"
                  : "opacity-70 hover:opacity-100"
              }`}
              aria-label={`Image ${i + 1}`}
            >
              <Image
                src={buildImageUrl(img.url)}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-2"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
