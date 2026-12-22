import { Suspense } from "react";
import BackLink from "@/components/BackLink";
import ProductDetails from "@/components/ProductDetails";
import ProductCard from "@/components/ProductCard";
import SellerProductView from "@/components/SellerProductView";
import { allProducts, getProduct } from "@/lib/products";

export function generateStaticParams() {
  return allProducts.map((product) => ({ id: product.id }));
}

async function ProductContent({ params }) {
  const { id } = await params;
  const product = getProduct(id);

  // Not one of the shop's own products? It may be a product added by a seller.
  if (!product) {
    return (
      <section className="section product-details-page">
        <div className="section-title">
          <h2>Product Details</h2>
          <BackLink>← Continue Shopping</BackLink>
        </div>

        <SellerProductView id={id} />
      </section>
    );
  }

  const related = allProducts
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return (
    <section className="section product-details-page">
      <div className="section-title">
        <h2>Product Details</h2>
        <BackLink>← Continue Shopping</BackLink>
      </div>

      <ProductDetails product={product} />

      {related.length > 0 && (
        <div className="related-section">
          <div className="section-title">
            <h2>You may also like</h2>
          </div>

          <div className="products">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<p style={{ padding: 40 }}>Loading...</p>}>
      <ProductContent params={params} />
    </Suspense>
  );
}