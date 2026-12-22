"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getCart, saveCart, setBuyNow, formatPrice } from "@/lib/cart";
import { useToast } from "@/lib/useToast";

export default function ProductDetails({ product }) {
  const router = useRouter();
  const { showToast, toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  function cartItem() {
    return {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      sellerEmail: product.sellerEmail || "",
      quantity,
    };
  }

  function addToCart() {
    const cart = getCart();

    if (cart.some((item) => item.id === product.id)) {
      showToast("This product is already in your cart.");
      return;
    }

    cart.push(cartItem());
    saveCart(cart);
    showToast("Product added to cart successfully.");
  }

  function buyNow() {
    setBuyNow(cartItem());
    router.push("/checkout");
  }

  return (
    <div id="product-details">
      <div className="product-details-container">
        <div className="product-gallery">
          <div className="product-details-image">
            <img src={product.image} alt={product.name} />
          </div>
        </div>

        <div className="product-details-info">
          <h1>{product.name}</h1>

          <div className="product-rating">
            {product.rating ? `⭐ ${product.rating} Rating` : "No reviews yet"}
          </div>

          <div className="product-details-brand">
            <strong>Sold by:</strong> {product.brand}
          </div>

          <div className="product-details-price">
            {formatPrice(product.price)}
            {product.discount > 0 && (
              <>
                {" "}
                <s className="old-price">{formatPrice(product.originalPrice)}</s>{" "}
                <span className="disc-badge">-{product.discount}%</span>
              </>
            )}
          </div>

          <div className="product-description">
            <strong>Product Description</strong>
            <p>{product.description}</p>
          </div>

          <div className="detail-quantity">
            <label>Quantity:</label>
            <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              −
            </button>
            <span>{quantity}</span>
            <button type="button" onClick={() => setQuantity(quantity + 1)}>
              +
            </button>
          </div>

          <div className="product-details-total">
            Total: <span>{formatPrice(product.price * quantity)}</span>
          </div>

          <div className="detail-buttons">
            <button type="button" className="detail-cart-btn" onClick={addToCart}>
              Add to Cart
            </button>
            <button type="button" className="detail-buy-btn" onClick={buyNow}>
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {toast}
    </div>
  );
}