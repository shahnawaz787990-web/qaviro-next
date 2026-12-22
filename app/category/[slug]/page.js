import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { categories, getCategory, getProductsByCategory } from "@/lib/products";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = getCategory(slug);

  if (!category) {
    notFound();
  }

  const items = getProductsByCategory(slug);

  return (
    <section className="section">
      <div className="section-title">
        <div>
          <h2>{category.name}</h2>
          <p>{category.description}</p>
        </div>
        <Link href="/">← Back to Home</Link>
      </div>

      <div className="products">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}