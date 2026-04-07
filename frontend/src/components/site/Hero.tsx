import Image from "next/image";
import Link from "next/link";
import { buildImageUrl } from "@/lib/config";
import type { Product } from "@/lib/types";
import WhatsAppButton from "./WhatsAppButton";

export default function Hero({ product }: { product?: Product }) {
  const image = product?.images[0]?.url;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white to-cloud">
      <div className="shell grid items-center gap-10 py-20 sm:py-28 md:grid-cols-2 md:py-36">
        <div className="fade-in-up">
          <p className="eyebrow">New arrivals</p>
          <h1 className="h1 mt-4">
            The phones
            <br />
            you love.
          </h1>
          <p className="mt-6 max-w-md text-lg text-mist">
            Manon brings you a handpicked selection of the latest and greatest
            smartphones. Pay on delivery, anywhere in the country.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">
              Shop now
            </Link>
            <WhatsAppButton
              variant="inline"
              message="Hi Manon, I'd like to know more about your phones."
            />
          </div>
        </div>
        <div className="fade-in-up relative mx-auto aspect-square w-full max-w-[460px]">
          {image && (
            <Image
              src={buildImageUrl(image)}
              alt={product?.name ?? "Featured phone"}
              fill
              sizes="(max-width: 768px) 80vw, 460px"
              className="object-contain"
              priority
            />
          )}
        </div>
      </div>
    </section>
  );
}
