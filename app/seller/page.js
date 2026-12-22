"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getRequest } from "@/lib/sellers";
import SellerDashboard from "@/components/SellerDashboard";

export default function SellerPage() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [request, setRequest] = useState(null);

  useEffect(() => {
    function load() {
      const current = getCurrentUser();
      setUser(current);
      setRequest(current ? getRequest(current.email) : null);
      setReady(true);
    }

    load();
    window.addEventListener("sellers-updated", load);
    window.addEventListener("auth-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("sellers-updated", load);
      window.removeEventListener("auth-updated", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  if (!ready) {
    return null;
  }

  if (!user) {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">🔒</div>
          <h2>Please login</h2>
          <Link href="/login" className="cart-btn success-btn">
            Login
          </Link>
        </div>
      </section>
    );
  }

  if (isAdmin(user)) {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">🛠️</div>
          <h2>You are the admin</h2>
          <p>Orders and seller requests are in the Admin Panel.</p>
          <Link href="/admin" className="cart-btn success-btn">
            Open Admin Panel
          </Link>
        </div>
      </section>
    );
  }

  if (!request || request.status !== "approved") {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">🏪</div>
          <h2>Seller account not active</h2>
          <p>
            {request && request.status === "rejected"
              ? `Your seller request was rejected. Reason: ${request.note || "not given"}`
              : "Your account is not an approved seller account yet."}
          </p>
          <Link href="/become-seller" className="cart-btn success-btn">
            Become a Seller
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <SellerDashboard user={user} request={request} />
    </section>
  );
}