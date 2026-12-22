"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCart, saveCart, setBuyNow, formatPrice } from "@/lib/cart";
import { useToast } from "@/lib/useToast";

export default function ProductCard({ product }) {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const href = `/product/${product.id}`;

  useEffect(() => {
    if (!menuOpen) return;

    function onDocClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  function openDetails() {
    router.push(href);
  }

  function stop(event) {
    event.stopPropagation();
  }

  function addToCart(event) {
    event.stopPropagation();
    setMenuOpen(false);

    const cart = getCart();
    if (cart.some((item) => item.id === product.id)) {
      showToast("This product is already in your cart.");
      return;
    }

    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      sellerEmail: product.sellerEmail || "",
      quantity: 1,
    });

    saveCart(cart);
    showToast("Product added to cart successfully.");
  }

  function buyNow(event) {
    event.stopPropagation();
    setMenuOpen(false);
    setBuyNow({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      sellerEmail: product.sellerEmail || "",
      quantity: 1,
    });
    router.push("/checkout");
  }

  function toggleDots(event) {
    event.stopPropagation();
    setMenuOpen((prev) => !prev);
  }

  return (
    <div className="product" onClick={openDetails}>
      <div className="product-top">
        <div className="product-image">
          <Link href={href} onClick={stop} aria-label={product.name}>
            <img src={product.image} alt={product.name} />
          </Link>
        </div>

        <div className="product-dots-wrap" ref={menuRef} onClick={stop}>
          <button
            type="button"
            className="product-dots-btn"
            aria-label="More product options"
            aria-expanded={menuOpen}
            onClick={toggleDots}
          >
            ⋮
          </button>

          {menuOpen && (
            <div className="product-dots-menu">
              <button type="button" onClick={addToCart}>
                Add to Cart
              </button>
              <button type="button" onClick={buyNow}>
                Buy Now
              </button>
              <Link href={href} onClick={() => setMenuOpen(false)}>
                View Details
              </Link>
            </div>
          )}
        </div>
      </div>

      <h3>
        <Link href={href} onClick={stop}>
          {product.name}
        </Link>
      </h3>

      <p className="price">
        {formatPrice(product.price)}
        {product.discount > 0 && product.originalPrice && (
          <>
            {" "}
            <s className="old-price">{formatPrice(product.originalPrice)}</s>{" "}
            <span className="disc-badge">-{product.discount}%</span>
          </>
        )}
      </p>

      <div className="product-actions">
        <button type="button" className="cart-btn" onClick={addToCart}>
          Add to Cart
        </button>
        <button type="button" className="buy-btn" onClick={buyNow}>
          Buy Now
        </button>
      </div>

      {toast}
    </div>
  );
}
