"use client";

import { useSearchParams } from "next/navigation";
import ProductGrid from "./ProductGrid";
import { allProducts } from "@/lib/products";

export default function SearchResults() {
  const query = (useSearchParams().get("q") || "").trim().toLowerCase();

  const results = query
    ? allProducts.filter((product) =>
        `${product.name} ${product.description} ${product.brand}`
          .toLowerCase()
          .includes(query)
      )
    : [];

  return (
    <>
      <div className="section-title">
        <h2>Search results for &quot;{query}&quot;</h2>
      </div>

      <ProductGrid
        products={results}
        emptyMessage="No products found. Try another word."
      />
    </>
  );
}