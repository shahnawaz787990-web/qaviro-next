import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { categories, featuredProducts } from "@/lib/products";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Shop Everything You Love</h1>
          <p>Discover amazing products at great prices.</p>
          <Link href="/#categories" className="shop-btn">
            Shop Now
          </Link>
        </div>
      </section>

      <section className="section category-section" id="categories">
        <div className="section-title">
          <h2>Shop by Category</h2>
        </div>

        <div className="categories">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="category"
            >
              <div className="category-icon">{category.icon}</div>
              <h3>{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="section" id="featured">
        <div className="section-title">
          <h2>Featured Products</h2>
          <Link href="/#categories">View All →</Link>
        </div>

        <div className="products">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}