import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="shell max-w-xl text-center">
        <p className="eyebrow">404</p>
        <h1 className="h2 mt-3">We couldn&apos;t find that page.</h1>
        <p className="mt-4 text-mist">
          The page you&apos;re looking for may have moved or never existed.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/" className="btn-primary">
            Back home
          </Link>
          <Link href="/shop" className="btn-secondary">
            Browse phones
          </Link>
        </div>
      </div>
    </section>
  );
}
