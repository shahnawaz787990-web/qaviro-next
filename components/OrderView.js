"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  getOrder,
  updateOrder,
  submitTransactionId,
  retryPayment,
  paymentStatusOf,
  PAYMENT_LABELS,
} from "@/lib/orders";
import { formatPrice } from "@/lib/cart";
import { store } from "@/lib/store";
import CopyButton from "./CopyButton";

const STEPS = ["new", "confirmed", "shipped", "delivered"];
const STEP_LABELS = {
  new: "Order placed",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
};

function pad(number) {
  return String(number).padStart(2, "0");
}

function timeLeft(deadline, now) {
  const seconds = Math.floor(Math.max(0, new Date(deadline).getTime() - now) / 1000);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function Row({ label, value }) {
  return (
    <div className="pay-row">
      <span>{label}</span>
      <strong>{value}</strong>
      <CopyButton text={value} />
    </div>
  );
}

// The account where the customer should send the money
function AccountDetails({ method }) {
  const p = store.payments;

  if (method === "EasyPaisa") {
    return (
      <>
        <Row label="Account title" value={p.easypaisa.accountTitle} />
        <Row label="EasyPaisa number" value={p.easypaisa.number} />
      </>
    );
  }

  if (method === "JazzCash") {
    return (
      <>
        <Row label="Account title" value={p.jazzcash.accountTitle} />
        <Row label="JazzCash number" value={p.jazzcash.number} />
      </>
    );
  }

  return (
    <>
      <Row label="Bank" value={p.bank.bankName} />
      <Row label="Account title" value={p.bank.accountTitle} />
      <Row label="Account number" value={p.bank.accountNumber} />
      {p.bank.iban && <Row label="IBAN" value={p.bank.iban} />}
    </>
  );
}

export default function OrderView() {
  const id = useSearchParams().get("id");
  const [order, setOrder] = useState(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [txId, setTxId] = useState("");

  useEffect(() => {
    function load() {
      setOrder(id ? getOrder(id) : null);
      setReady(true);
    }

    load();
    window.addEventListener("orders-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("orders-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [id]);

  // A clock that ticks every second (for the countdown)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stored = order ? paymentStatusOf(order) : "";
  const timeIsUp =
    Boolean(order) &&
    stored === "awaiting" &&
    Boolean(order.paymentDeadline) &&
    now > new Date(order.paymentDeadline).getTime();
  const status = timeIsUp ? "expired" : stored;

  // Save "expired" so the admin sees it too
  useEffect(() => {
    if (timeIsUp) {
      updateOrder(order.id, { paymentStatus: "expired" });
    }
  }, [timeIsUp, order]);

  if (!ready) {
    return null;
  }

  if (!order) {
    return (
      <div className="success-box">
        <div className="success-icon">🔍</div>
        <h2>Order not found</h2>
        <p>We could not find this order in this browser.</p>
        <Link href="/" className="cart-btn success-btn">
          Back to Home
        </Link>
      </div>
    );
  }

  const c = order.customer;
  const methods = c.country === "PK" ? ["EasyPaisa", "JazzCash", "Bank Transfer"] : ["Bank Transfer"];
  const method = methods.includes(c.payment) ? c.payment : methods[0];

  function handleMethodChange(event) {
    updateOrder(order.id, { customer: { ...c, payment: event.target.value } });
  }

  function handlePaid(event) {
    event.preventDefault();
    submitTransactionId(order.id, txId.trim());
    setTxId("");
  }

  return (
    <div className="order-page">
      <div className="section-title">
        <h2>Order {order.id}</h2>
        <Link href="/">← Continue Shopping</Link>
      </div>

      {/* ---------- Payment box ---------- */}
      <div className="pay-panel">
        <span className={`pay-badge ${status}`}>{PAYMENT_LABELS[status] || status}</span>

        {status === "cod" && (
          <>
            <h3>Cash on Delivery</h3>
            <p>
              Please keep <strong>{formatPrice(order.total)}</strong> ready and pay in cash
              when your order arrives.
            </p>
          </>
        )}

        {status === "awaiting" && (
          <>
            <h3>Complete your payment</h3>
            <div className="pay-amount">{formatPrice(order.total)}</div>
            {order.delivery === null && (
              <p className="payment-note">
                This is the price of your products. The delivery charges will be confirmed
                with you separately.
              </p>
            )}
            <p className="pay-timer">
              ⏳ Time left to pay: {timeLeft(order.paymentDeadline, now)}
            </p>

            <label htmlFor="pay-method" style={{ display: "block", marginTop: 15, fontWeight: "bold" }}>
              Pay with
            </label>
            <select
              id="pay-method"
              value={method}
              onChange={handleMethodChange}
              style={{ padding: 10, borderRadius: 8, border: "1px solid #d8d8d8", marginBottom: 10 }}
            >
              {methods.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <AccountDetails method={method} />

            {store.payments.qrImage && (
              <div className="pay-qr">
                <img src={store.payments.qrImage} alt="Scan to pay" />
                <p>Or scan this QR with your bank or wallet app</p>
              </div>
            )}

            <p className="pay-tip">
              1. Open your bank or wallet app and send exactly{" "}
              <strong>{formatPrice(order.total)}</strong>.
              <br />
              2. If the app has a note or reason box, write your Order ID:{" "}
              <strong>{order.id}</strong>.
              <br />
              3. Type the Transaction ID you got below, and press &quot;I have paid&quot;.
            </p>

            <form onSubmit={handlePaid}>
              <label htmlFor="pay-txid" style={{ display: "block", marginTop: 15, fontWeight: "bold" }}>
                Transaction ID
              </label>
              <input
                type="text"
                id="pay-txid"
                value={txId}
                onChange={(event) => setTxId(event.target.value)}
                placeholder="The ID you got after sending the payment"
                maxLength={40}
                required
                style={{ width: "100%", padding: 13, borderRadius: 8, border: "1px solid #d8d8d8" }}
              />
              <button type="submit" className="checkout-place-btn">
                I have paid
              </button>
            </form>
          </>
        )}

        {status === "review" && (
          <>
            <div className="pay-state-icon">🔎</div>
            <h3>We are checking your payment</h3>
            <p>
              Transaction ID: <strong>{order.transactionId}</strong>
            </p>
            <p>This usually takes a few minutes. This page will update by itself.</p>
            <button type="button" className="buy-btn" style={{ width: "auto", padding: "10px 20px" }} onClick={() => retryPayment(order.id)}>
              Wrong ID? Enter again
            </button>
          </>
        )}

        {status === "paid" && (
          <>
            <div className="pay-state-icon">✅</div>
            <h3>Payment received. Thank you!</h3>
            <p>
              We received <strong>{formatPrice(order.total)}</strong>. Your order will be
              prepared now.
            </p>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="pay-state-icon">❌</div>
            <h3>Payment failed</h3>
            <p>{order.paymentNote}</p>
            <button type="button" className="cart-btn" style={{ width: "auto", padding: "12px 28px" }} onClick={() => retryPayment(order.id)}>
              Try again
            </button>
          </>
        )}

        {status === "expired" && (
          <>
            <div className="pay-state-icon">⌛</div>
            <h3>Payment time ended</h3>
            <p>We did not receive your payment in time.</p>
            <button type="button" className="cart-btn" style={{ width: "auto", padding: "12px 28px" }} onClick={() => retryPayment(order.id)}>
              Try again
            </button>
          </>
        )}
      </div>

      {/* ---------- Order progress ---------- */}
      <div className="pay-panel">
        <h3>Order status</h3>
        {order.status === "cancelled" ? (
          <p>This order was cancelled. {order.cancelReason}</p>
        ) : (
          <div className="pay-steps">
            {STEPS.map((step) => (
              <div
                key={step}
                className={
                  STEPS.indexOf(step) <= STEPS.indexOf(order.status) ? "pay-step done" : "pay-step"
                }
              >
                {STEP_LABELS[step]}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------- Order summary ---------- */}
      <div className="pay-panel">
        <h3>Your order</h3>

        {order.items.map((item) => (
          <div className="order-line" key={item.id}>
            <span>
              {item.name} × {item.quantity}
            </span>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </div>
        ))}

        <div className="order-totals">
          <div className="order-line">
            <span>Delivery</span>
            <strong>{order.delivery === null ? "To be confirmed" : formatPrice(order.delivery)}</strong>
          </div>
          <div className="order-line">
            <span>Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        </div>

        <p className="order-date" style={{ marginTop: 12 }}>
          Need help? Use the WhatsApp Support button at the bottom of the page.
        </p>
      </div>
    </div>
  );
}