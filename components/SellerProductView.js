"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductDetails from "./ProductDetails";
import { getAllSellerProducts, discountedPrice } from "@/lib/sellerProducts";
import { getRequest } from "@/lib/sellers";
import { getCurrentUser } from "@/lib/auth";

// Shows a product that a seller added (opened with the product's share link)
export default function SellerProductView({ id }) {
  const [state, setState] = useState({ ready: false, product: null });

  useEffect(() => {
    function load() {
      const found = getAllSellerProducts().find((item) => item.id === id);
      const user = getCurrentUser();
      const isOwner = Boolean(
        found && user && user.email.toLowerCase() === found.sellerEmail
      );

      // Hidden products can only be seen by their own seller
      if (!found || (found.status !== "active" && !isOwner)) {
        setState({ ready: true, product: null });
        return;
      }

      const shop = getRequest(found.sellerEmail);

      setState({
        ready: true,
        product: {
          id: found.id,
          name: found.name,
          price: discountedPrice(found),
          originalPrice: found.price,
          discount: found.discount || 0,
          image: found.image,
          description: found.description,
          brand: shop ? shop.shopName : "QAVIRO Seller",
          category: found.category,
          sellerEmail: found.sellerEmail,
        },
      });
    }

    load();
    window.addEventListener("seller-products-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("seller-products-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [id]);

  if (!state.ready) {
    return null;
  }

  if (!state.product) {
    return (
      <div className="success-box">
        <div className="success-icon">🔍</div>
        <h2>Product not found</h2>
        <p>This product does not exist, or it is not available any more.</p>
        <Link href="/" className="cart-btn success-btn">
          Back to Home
        </Link>
      </div>
    );
  }

  return <ProductDetails product={state.product} />;
}