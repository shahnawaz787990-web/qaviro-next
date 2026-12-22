"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCart, saveCart, clearCart, clearBuyNow, formatPrice } from "@/lib/cart";

export default function CartPage() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    clearBuyNow(); // opening the cart cancels any old "Buy Now" item
    setCart(getCart());
  }, []);

  function update(newCart) {
    setCart(newCart);
    saveCart(newCart);
  }

  function changeQuantity(id, change) {
    update(
      cart.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item
      )
    );
  }

  function removeItem(id) {
    update(cart.filter((item) => item.id !== id));
  }

  function emptyCart() {
    clearCart();
    setCart([]);
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="section cart-page">
      <div className="section-title">
        <h2>Shopping Cart 🛒</h2>
        <Link href="/">← Continue Shopping</Link>
      </div>

      {/* The empty-cart message is shown by CSS (#cart-items:empty) */}
      <div id="cart-items">
        {cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <div className="cart-product-image">
              <Link href={`/product/${item.id}`} aria-label={item.name}>
                <img src={item.image} alt={item.name} />
              </Link>
            </div>

            <div className="cart-product-info">
              <h3>
                <Link href={`/product/${item.id}`}>{item.name}</Link>
              </h3>
              <p>Price: {formatPrice(item.price)}</p>

              <div className="quantity-box">
                <button
                  type="button"
                  className="quantity-btn"
                  onClick={() => changeQuantity(item.id, -1)}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  className="quantity-btn"
                  onClick={() => changeQuantity(item.id, 1)}
                >
                  +
                </button>
              </div>

              <p className="product-total">
                Total: {formatPrice(item.price * item.quantity)}
              </p>
            </div>

            <button
              type="button"
              className="remove-btn"
              onClick={() => removeItem(item.id)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-total">
        <h3>Total: {formatPrice(total)}</h3>

        <button type="button" className="buy-btn" onClick={emptyCart}>
          Clear Cart
        </button>

        <Link href="/checkout" id="checkout-btn" className="cart-btn">
          Checkout
        </Link>
      </div>
    </section>
  );
}