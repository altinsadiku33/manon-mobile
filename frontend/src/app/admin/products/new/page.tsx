import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">New product</h1>
        <p className="text-sm text-mist">
          Add a new phone to the catalog.
        </p>
      </header>
      <ProductForm />
    </div>
  );
}
