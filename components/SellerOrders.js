"use client";

import { useEffect, useRef, useState } from "react";
import {
  getSellerOrders,
  sellerItems,
  sellerStatusOf,
  updateSellerStatus,
  paymentStatusOf,
  PAYMENT_LABELS,
} from "@/lib/orders";
import { formatPrice } from "@/lib/cart";

const STATUSES = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
];

function label(value) {
  const found = STATUSES.find((item) => item.value === value);
  return found ? found.label : value;
}

// The orders of one seller (only his own items are shown)
export default function SellerOrders({ user }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");

  const loaded = useRef(false);
  const lastCount = useRef(0);

  useEffect(() => {
    function load() {
      const list = getSellerOrders(user.email);

      // A new order arrived while this page was open
      if (loaded.current && list.length > lastCount.current) {
        setNotice("🔔 New order received!");
        setTimeout(() => setNotice(""), 8000);
      }

      loaded.current = true;
      lastCount.current = list.length;
      setOrders(list);
    }

    load();
    window.addEventListener("orders-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("orders-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [user.email]);

  function changeStatus(order, value) {
    const payment = paymentStatusOf(order);
    const needsPayment = payment !== "paid" && payment !== "cod";

    if (needsPayment && (value === "shipped" || value === "delivered")) {
      const ok = window.confirm(
        "The payment of this order is not confirmed yet. Do you still want to continue?"
      );

      if (!ok) return;
    }

    updateSellerStatus(order.id, user.email, value);
  }

  const shown = orders.filter((order) => {
    if (filter === "all") return true;
    if (filter === "cancelled") return order.status === "cancelled";
    return order.status !== "cancelled" && sellerStatusOf(order, user.email) === filter;
  });

  return (
    <div className="dash-card">
      <div className="dash-card-head">
        <h2>Orders ({orders.length})</h2>
      </div>

      {notice && <div className="seller-notice">{notice}</div>}

      <div className="seller-toolbar">
        <label htmlFor="seller-order-filter">Show:</label>
        <select
          id="seller-order-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All orders</option>
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {shown.length === 0 && (
        <p className="empty-message" style={{ boxShadow: "none" }}>
          No orders yet. When a customer buys one of your products, the order
          appears here by itself.
        </p>
      )}

      {shown.map((order) => {
        const c = order.customer;
        const mine = sellerItems(order, user.email);
        const myTotal = mine.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const cancelled = order.status === "cancelled";
        const payment = paymentStatusOf(order);
        const status = sellerStatusOf(order, user.email);
        const address = [c.address, c.city, c.state, c.postcode, c.countryName]
          .filter(Boolean)
          .join(", ");

        return (
          <div className={`order-card status-${cancelled ? "cancelled" : status}`} key={order.id}>
            <div className="order-head">
              <div>
                <h3>Order {order.id}</h3>
                <p className="order-date">{new Date(order.createdAt).toLocaleString("en-GB")}</p>
              </div>
              <span className={`status-badge ${cancelled ? "cancelled" : status}`}>
                {cancelled ? "Cancelled" : label(status)}
              </span>
            </div>

            <div className="order-grid">
              <div>
                <h4>Customer</h4>
                <p>{c.name}</p>
                <p>{c.phone}</p>
              </div>
              <div>
                <h4>Delivery address</h4>
                <p>{address}</p>
              </div>
              <div>
                <h4>Payment</h4>
                <span className={`pay-badge ${payment}`}>{PAYMENT_LABELS[payment] || payment}</span>
              </div>
            </div>

            <div className="order-items">
              {mine.map((item) => (
                <div className="order-line" key={item.id}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="order-line">
                <span>Your items total</span>
                <strong>{formatPrice(myTotal)}</strong>
              </div>
            </div>

            {cancelled && (
              <div className="order-warning">
                🚫 This order was cancelled by the store. {order.cancelReason}
              </div>
            )}

            {!cancelled && payment !== "paid" && payment !== "cod" && (
              <div className="order-warning">
                ⚠️ The payment is not confirmed yet. Please send the product only after
                the payment shows &quot;Paid&quot;.
              </div>
            )}

            {!cancelled && (
              <div className="order-actions">
                <label htmlFor={`my-status-${order.id}`}>Your status:</label>
                <select
                  id={`my-status-${order.id}`}
                  value={status}
                  onChange={(event) => changeStatus(order, event.target.value)}
                >
                  {STATUSES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}