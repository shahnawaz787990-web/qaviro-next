"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function OrderSuccessPage() {
  const [order, setOrder] = useState(null);

  useEffect(() => {
    try {
      setOrder(JSON.parse(localStorage.getItem("qaviroLastOrder")));
    } catch (error) {
      setOrder(null);
    }
  }, []);

  return (
    <section className="section">
      <div className="success-box">
        <div className="success-icon">✅</div>
        <h2>Your order has been placed successfully!</h2>

        {order && (
          <p>
            Order ID: <strong>{order.id}</strong>
          </p>
        )}

        <p>
          Your order has been sent to the seller. We will contact you soon to
          confirm it.
        </p>

        <div>
          <Link href="/" className="cart-btn success-btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  );
}