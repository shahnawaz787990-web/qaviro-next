"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getRequests, setRequestStatus, countPendingRequests } from "@/lib/sellers";
import { countNewOrders } from "@/lib/orders";
import OrdersPanel from "@/components/OrdersPanel";

const ORDER = { pending: 0, approved: 1, rejected: 2 };

function paymentLines(payments) {
  const lines = [];
  if (!payments) return lines;

  if (payments.easypaisa && payments.easypaisa.number) {
    lines.push(`EasyPaisa: ${payments.easypaisa.number} (${payments.easypaisa.title})`);
  }
  if (payments.jazzcash && payments.jazzcash.number) {
    lines.push(`JazzCash: ${payments.jazzcash.number} (${payments.jazzcash.title})`);
  }
  if (payments.bank && payments.bank.accountNumber) {
    const bank = payments.bank;
    lines.push(`${bank.bankName}: ${bank.accountNumber} (${bank.title})`);
    if (bank.iban) lines.push(`IBAN: ${bank.iban}`);
  }

  return lines;
}

export default function AdminPage() {
  const [ready, setReady] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [tab, setTab] = useState("requests");
  const [requests, setRequests] = useState([]);
  const [pending, setPending] = useState(0);
  const [newOrders, setNewOrders] = useState(0);
  const [reasons, setReasons] = useState({});

  useEffect(() => {
    function load() {
      setAllowed(isAdmin(getCurrentUser()));
      setRequests(getRequests());
      setPending(countPendingRequests());
      setNewOrders(countNewOrders());
      setReady(true);
    }

    load();
    window.addEventListener("sellers-updated", load);
    window.addEventListener("orders-updated", load);
    window.addEventListener("auth-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("sellers-updated", load);
      window.removeEventListener("orders-updated", load);
      window.removeEventListener("auth-updated", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  if (!ready) {
    return null;
  }

  if (!allowed) {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">🔒</div>
          <h2>Admin access only</h2>
          <p>Please login with the admin account.</p>
          <Link href="/login" className="cart-btn success-btn">
            Login
          </Link>
        </div>
      </section>
    );
  }

  const sorted = [...requests].sort(
    (a, b) => ORDER[a.status] - ORDER[b.status] || b.submittedAt.localeCompare(a.submittedAt)
  );

  return (
    <section className="section">
      <div className="seller-page">
        <div className="section-title">
          <h2>Admin Panel 🛠️</h2>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={tab === "requests" ? "admin-tab active" : "admin-tab"}
            onClick={() => setTab("requests")}
          >
            Seller requests {pending > 0 && `(${pending} new)`}
          </button>
          <button
            type="button"
            className={tab === "orders" ? "admin-tab active" : "admin-tab"}
            onClick={() => setTab("orders")}
          >
            Orders {newOrders > 0 && `(${newOrders} new)`}
          </button>
        </div>

        {tab === "orders" && <OrdersPanel />}

        {tab === "requests" && (
          <>
            {sorted.length === 0 && <p className="empty-message">No seller requests yet.</p>}

            {sorted.map((request) => {
              const reason = (reasons[request.userEmail] || "").trim();

              return (
                <div
                  className={`order-card ${request.status === "pending" ? "status-new" : ""}`}
                  key={request.userEmail}
                >
                  <div className="order-head">
                    <div>
                      <h3>{request.shopName}</h3>
                      <p className="order-date">
                        {request.userName} · {request.userEmail}
                      </p>
                      <p className="order-date">
                        Requested {new Date(request.submittedAt).toLocaleString("en-GB")}
                      </p>
                    </div>
                    <span className={`status-badge ${request.status}`}>{request.status}</span>
                  </div>

                  <div className="order-grid">
                    <div>
                      <h4>Contact</h4>
                      <p>{request.phone}</p>
                      <p>
                        {[request.address, request.city, request.country]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                    <div>
                      <h4>What they sell</h4>
                      <p>{request.about}</p>
                    </div>
                    <div>
                      <h4>Payment methods (seller adds later)</h4>
                      {paymentLines(request.payments).map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </div>

                  {request.status === "rejected" && request.note && (
                    <p className="order-date" style={{ marginBottom: 10 }}>
                      Reason shown to the seller: <strong>{request.note}</strong>
                    </p>
                  )}

                  <div className="request-actions">
                    {request.status !== "approved" && (
                      <button
                        type="button"
                        className="approve-btn"
                        onClick={() => setRequestStatus(request.userEmail, "approved", "")}
                      >
                        ✅ Approve
                      </button>
                    )}

                    {/* A reason is required, so the seller knows why */}
                    {(request.status === "pending" || request.status === "approved") && (
                      <>
                        <input
                          type="text"
                          className="reject-reason"
                          placeholder={
                            request.status === "approved"
                              ? "Reason for removing seller access (required)"
                              : "Reason for rejecting (required, the seller will see it)"
                          }
                          value={reasons[request.userEmail] || ""}
                          onChange={(event) =>
                            setReasons({ ...reasons, [request.userEmail]: event.target.value })
                          }
                        />
                        <button
                          type="button"
                          className="reject-btn"
                          disabled={!reason}
                          onClick={() => {
                            setRequestStatus(request.userEmail, "rejected", reason);
                            setReasons({ ...reasons, [request.userEmail]: "" });
                          }}
                        >
                          {request.status === "approved" ? "Remove seller access" : "❌ Reject"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </section>
  );
}