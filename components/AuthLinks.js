"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCurrentUser, logoutUser, isAdmin } from "@/lib/auth";
import { countNewOrders } from "@/lib/orders";
import { getSellerStatus, countPendingRequests } from "@/lib/sellers";

// Navbar: Login / Sign Up when logged out.
// When logged in: "Hi, name" button with a small menu (switch account, logout).
export default function AuthLinks() {
  const pathname = usePathname();
  const menuRef = useRef(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [newOrders, setNewOrders] = useState(0);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [sellerStatus, setSellerStatus] = useState("none");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const current = getCurrentUser();
      setUser(current);
      setNewOrders(countNewOrders());
      setPendingRequests(countPendingRequests());
      setSellerStatus(current ? getSellerStatus(current.email) : "none");
      setReady(true);
    };

    update();
    window.addEventListener("auth-updated", update);
    window.addEventListener("orders-updated", update);
    window.addEventListener("sellers-updated", update);
    window.addEventListener("storage", update);

    return () => {
      window.removeEventListener("auth-updated", update);
      window.removeEventListener("orders-updated", update);
      window.removeEventListener("sellers-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  // Close the menu on a click outside it, or when Escape is pressed
  useEffect(() => {
    function onMouseDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function onKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Close the menu when the page changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!ready) {
    return null;
  }

  if (!user) {
    return (
      <>
        <Link href="/login">Login</Link>
        <Link href="/register">Sign Up</Link>
      </>
    );
  }

  const firstName = String(user.fullName || "").split(" ")[0];
  const admin = isAdmin(user);
  const approvedSeller = !admin && sellerStatus === "approved";
  const inAdminArea = pathname.startsWith("/admin");
  const inSellerArea = pathname.startsWith("/seller");
  const adminBadge = newOrders + pendingRequests;

  return (
    <>
      {admin && (
        <Link href="/admin">
          Admin 🛠️
          {adminBadge > 0 && <span className="order-badge">{adminBadge}</span>}
        </Link>
      )}

      <div className="account-menu" ref={menuRef}>
        <button
          type="button"
          className="account-button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Hi, {firstName} 👤 ▾
        </button>

        {open && (
          <div className="account-dropdown">
            <div className="account-info">
              <strong>{user.fullName}</strong>
              <span>{user.email}</span>
            </div>

            {/* Admin */}
            {admin && !inAdminArea && <Link href="/admin">🛠️ Admin panel</Link>}
            {admin && inAdminArea && <Link href="/">🛍️ Switch to Buyer account</Link>}

            {/* Approved seller: switch between seller and buyer */}
            {approvedSeller && !inSellerArea && (
              <Link href="/seller">📦 Switch to Seller account</Link>
            )}
            {approvedSeller && inSellerArea && (
              <Link href="/">🛍️ Switch to Buyer account</Link>
            )}

            {/* Buyer who is not a seller yet: opens the details form */}
            {!admin && !approvedSeller && (
              <Link href="/become-seller">
                {sellerStatus === "pending"
                  ? "⏳ Switch to Seller account (request pending)"
                  : sellerStatus === "rejected"
                  ? "❌ Seller request rejected (see reason)"
                  : "🏪 Switch to Seller account"}
              </Link>
            )}

            <Link href="/" onClick={logoutUser}>
              🚪 Logout
            </Link>
          </div>
        )}
      </div>
    </>
  );
}