"use client";

import { useEffect, useRef, useState } from "react";
import {
  getOrders,
  updateOrder,
  updateOrderStatus,
  cancelOrder,
  sellerStatusOf,
  paymentStatusOf,
  markPaid,
  markPaymentFailed,
  PAYMENT_LABELS,
} from "@/lib/orders";
import { getRequest } from "@/lib/sellers";
import { formatPrice } from "@/lib/cart";
import OrderHistoryTools from "./OrderHistoryTools";

const STATUSES = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function statusLabel(value) {
  const found = STATUSES.find((item) => item.value === value);
  return found ? found.label : value;
}

function shopName(email) {
  const request = getRequest(email);
  return request ? request.shopName : email;
}

// All customer orders (shown to the admin)
export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const [reasons, setReasons] = useState({});
  const [cancelReasons, setCancelReasons] = useState({});

  const loaded = useRef(false);
  const lastCount = useRef(0);

  useEffect(() => {
    function loadOrders() {
      const list = getOrders();

      // A new order arrived while this page was open
      if (loaded.current && list.length > lastCount.current) {
        setNotice("🔔 New order received!");
        setTimeout(() => setNotice(""), 8000);
      }

      loaded.current = true;
      lastCount.current = list.length;
      setOrders(list);
    }

    loadOrders();
    window.addEventListener("orders-updated", loadOrders);
    window.addEventListener("storage", loadOrders);

    return () => {
      window.removeEventListener("orders-updated", loadOrders);
      window.removeEventListener("storage", loadOrders);
    };
  }, []);

  const shown = filter === "all" ? orders : orders.filter((order) => order.status === filter);

  return (
    <>
      {notice && <div className="seller-notice">{notice}</div>}

      <OrderHistoryTools />

      <div className="seller-toolbar">
        <label htmlFor="order-filter">Show:</label>
        <select
          id="order-filter"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All orders</option>
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {shown.length === 0 && <p className="empty-message">No orders yet.</p>}

      {shown.map((order) => {
        const c = order.customer;
        const address = [c.address, c.city, c.state, c.postcode, c.countryName]
          .filter(Boolean)
          .join(", ");
        const ps = paymentStatusOf(order);
        const txId = order.transactionId || c.transactionId;
        const cancelled = order.status === "cancelled";

        // The sellers whose products are in this order
        const sellers = [
          ...new Set(order.items.map((item) => item.sellerEmail).filter(Boolean)),
        ];

        return (
          <div className={`order-card status-${order.status}`} key={order.id}>
            <div className="order-head">
              <div>
                <h3>Order {order.id}</h3>
                <p className="order-date">
                  {new Date(order.createdAt).toLocaleString("en-GB")}
                </p>
              </div>
              <span className={`status-badge ${order.status}`}>
                {statusLabel(order.status)}
              </span>
            </div>

            <div className="order-grid">
              <div>
                <h4>Customer</h4>
                <p>{c.name}</p>
                <p>{c.phone}</p>
                {order.userEmail && <p>{order.userEmail}</p>}
              </div>
              <div>
                <h4>Delivery address</h4>
                <p>{address}</p>
              </div>
              <div>
                <h4>Payment method</h4>
                <p>{c.payment}</p>
              </div>
            </div>

            <div className="order-items">
              {order.items.map((item) => (
                <div className="order-line" key={item.id}>
                  <span>
                    {item.name} × {item.quantity}
                    {item.sellerEmail && (
                      <span style={{ color: "#777", fontSize: 12 }}>
                        {" "}
                        (seller: {shopName(item.sellerEmail)})
                      </span>
                    )}
                  </span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="order-line">
                <span>Subtotal</span>
                <strong>{formatPrice(order.subtotal)}</strong>
              </div>
              <div className="order-line">
                <span>Delivery</span>
                <strong>
                  {order.delivery === null ? "To be confirmed" : formatPrice(order.delivery)}
                </strong>
              </div>
              <div className="order-line">
                <span>Total</span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>

            {sellers.length > 0 && (
              <div className="seller-chips">
                {sellers.map((email) => (
                  <span className="seller-chip" key={email}>
                    {shopName(email)}: {statusLabel(sellerStatusOf(order, email))}
                  </span>
                ))}
              </div>
            )}

            {/* Payment: check the money in your bank or wallet app, then click */}
            <div className="order-payment">
              <span className={`pay-badge ${ps}`}>{PAYMENT_LABELS[ps] || ps}</span>

              {txId && (
                <span>
                  Transaction ID: <strong>{txId}</strong>
                </span>
              )}

              {ps === "failed" && order.paymentNote && <span>Reason: {order.paymentNote}</span>}

              {ps !== "paid" && !cancelled && (
                <button type="button" className="approve-btn" onClick={() => markPaid(order.id)}>
                  {ps === "cod" ? "💵 Cash received" : "✅ Mark as Paid"}
                </button>
              )}

              {(ps === "review" || ps === "awaiting") && !cancelled && (
                <>
                  <input
                    type="text"
                    className="reject-reason"
                    placeholder="Reason if not found (optional)"
                    value={reasons[order.id] || ""}
                    onChange={(event) =>
                      setReasons({ ...reasons, [order.id]: event.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="reject-btn"
                    onClick={() => markPaymentFailed(order.id, reasons[order.id] || "")}
                  >
                    ❌ Payment failed
                  </button>
                </>
              )}
            </div>

            {/* Cancel or restore the whole order */}
            {cancelled ? (
              <div className="order-payment">
                <span>🚫 Cancelled: {order.cancelReason}</span>
                <button
                  type="button"
                  className="approve-btn"
                  onClick={() => updateOrder(order.id, { status: "new", cancelReason: "" })}
                >
                  ↩ Restore order
                </button>
              </div>
            ) : (
              <div className="order-payment">
                <input
                  type="text"
                  className="reject-reason"
                  placeholder="Reason to cancel (example: unsafe or fake order)"
                  value={cancelReasons[order.id] || ""}
                  onChange={(event) =>
                    setCancelReasons({ ...cancelReasons, [order.id]: event.target.value })
                  }
                />
                <button
                  type="button"
                  className="reject-btn"
                  onClick={() => cancelOrder(order.id, cancelReasons[order.id] || "")}
                >
                  🚫 Cancel order
                </button>
              </div>
            )}

            <div className="order-actions">
              <label htmlFor={`status-${order.id}`}>Order status:</label>
              <select
                id={`status-${order.id}`}
                value={order.status}
                onChange={(event) => updateOrderStatus(order.id, event.target.value)}
              >
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      })}
    </>
  );
}