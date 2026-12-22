"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import {
  clearBuyNow,
  clearCart,
  formatPrice,
  getBuyNow,
  getCart,
  saveCart,
} from "@/lib/cart";
import { store } from "@/lib/store";

const ORDERS_KEY = "qaviroOrders";
const NOTIFIED_KEY = "qaviroNotifiedOrders";

function readOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(list) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
  } catch {
    // ignore quota errors
  }
}

function wasNotified(orderId) {
  try {
    const raw = sessionStorage.getItem(NOTIFIED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.includes(orderId);
  } catch {
    return false;
  }
}

function markNotified(orderId) {
  try {
    const raw = sessionStorage.getItem(NOTIFIED_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const next = Array.from(new Set([...(Array.isArray(list) ? list : []), orderId]));
    sessionStorage.setItem(NOTIFIED_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [isBuyNow, setIsBuyNow] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [countryName, setCountryName] = useState("Pakistan");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const buyNowItem = getBuyNow();
    if (buyNowItem) {
      setItems([buyNowItem]);
      setIsBuyNow(true);
      return;
    }
    setItems(getCart());
    setIsBuyNow(false);
  }, []);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const price = Number(item.price || 0);
      const qty = Number(item.quantity || 1);
      return sum + price * qty;
    }, 0);
  }, [items]);

  const deliveryFee = items.length > 0 ? 250 : 0;
  const total = subtotal + deliveryFee;

  async function handlePlaceOrder(event) {
    event.preventDefault();
    setError("");

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }
    if (!name.trim() || !phone.trim() || !city.trim() || !address.trim()) {
      setError("Please fill in your name, phone, city, and address.");
      return;
    }

    setSubmitting(true);

    const orderId = `QVR-${Date.now().toString().slice(-6)}`;
    const now = Date.now();
    const expiresAt =
      paymentMethod === "cod"
        ? null
        : now + (store.paymentWindowMinutes || 120) * 60 * 1000;

    const order = {
      id: orderId,
      createdAt: now,
      expiresAt,
      status: paymentMethod === "cod" ? "confirmed" : "awaiting_payment",
      paymentMethod,
      subtotal,
      deliveryFee,
      total,
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        countryName: countryName.trim() || "Pakistan",
        city: city.trim(),
        address: address.trim(),
      },
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        image: item.image || "",
        sellerEmail: item.sellerEmail || "",
      })),
    };

    const existing = readOrders();
    saveOrders([order, ...existing]);

    try {
      localStorage.setItem("qaviroLastOrder", JSON.stringify(order));
    } catch {
      // ignore storage errors
    }

    if (isBuyNow) {
      clearBuyNow();
    } else {
      clearCart();
      saveCart([]);
    }

    if (!wasNotified(order.id)) {
      markNotified(order.id);
      try {
        await fetch("/api/order-notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            total: order.total,
            customer: order.customer,
            items: order.items,
          }),
        });
      } catch {
        // Email fail ho tab bhi order redirect na ruke
      }
    }

    router.push(`/order?id=${encodeURIComponent(order.id)}`);
  }

  return (
    <SiteShell>
      <div className="checkout-page">
        <h1>Checkout</h1>

        {items.length === 0 ? (
          <div className="empty-box">
            <p>Your cart is empty.</p>
            <Link href="/" className="buy-btn">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <form className="checkout-form" onSubmit={handlePlaceOrder}>
              <h2>Delivery Details</h2>

              {error && <p className="error-text">{error}</p>}

              <label>
                Full Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <label>
                Phone / WhatsApp
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </label>

              <label>
                Email (optional for order updates)
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label>
                Country
                <input
                  type="text"
                  value={countryName}
                  onChange={(e) => setCountryName(e.target.value)}
                />
              </label>

              <label>
                City
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </label>

              <label>
                Street Address
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </label>

              <h2>Payment Method</h2>
              <div className="pay-options">
                <label className="pay-row">
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  Cash on Delivery
                </label>

                <label className="pay-row">
                  <input
                    type="radio"
                    name="payment"
                    value="easypaisa"
                    checked={paymentMethod === "easypaisa"}
                    onChange={() => setPaymentMethod("easypaisa")}
                  />
                  EasyPaisa ({store.payments?.easypaisa?.number})
                </label>

                <label className="pay-row">
                  <input
                    type="radio"
                    name="payment"
                    value="jazzcash"
                    checked={paymentMethod === "jazzcash"}
                    onChange={() => setPaymentMethod("jazzcash")}
                  />
                  JazzCash ({store.payments?.jazzcash?.number})
                </label>

                <label className="pay-row">
                  <input
                    type="radio"
                    name="payment"
                    value="bank"
                    checked={paymentMethod === "bank"}
                    onChange={() => setPaymentMethod("bank")}
                  />
                  Bank Transfer ({store.payments?.bank?.bankName})
                </label>
              </div>

              <button type="submit" className="buy-btn" disabled={submitting}>
                {submitting ? "Placing Order..." : `Place Order (${formatPrice(total)})`}
              </button>
            </form>

            <aside className="order-summary">
              <h2>Order Summary</h2>
              {items.map((item) => (
                <div className="summary-item" key={item.id}>
                  <span>
                    {item.name} × {item.quantity || 1}
                  </span>
                  <strong>
                    {formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}
                  </strong>
                </div>
              ))}
              <hr />
              <div className="summary-item">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="summary-item">
                <span>Delivery</span>
                <strong>{formatPrice(deliveryFee)}</strong>
              </div>
              <div className="summary-item total">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            </aside>
          </div>
        )}
      </div>
    </SiteShell>
  );
}
