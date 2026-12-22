"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";

// Shows products with a "Sort by" box
export default function ProductGrid({ products, emptyMessage = "No products found." }) {
  const [sort, setSort] = useState("default");

  const list = [...products];

  if (sort === "price-low") list.sort((a, b) => a.price - b.price);
  if (sort === "price-high") list.sort((a, b) => b.price - a.price);
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));

  if (list.length === 0) {
    return <p className="empty-message">{emptyMessage}</p>;
  }

  return (
    <>
      <div className="sort-bar">
        <label htmlFor="sort">Sort by:</label>
        <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="default">Default</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      <div className="products">
        {list.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </>
  );
}