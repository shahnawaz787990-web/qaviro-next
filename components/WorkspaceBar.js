"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getCurrentUser, logoutUser } from "@/lib/auth";

// The top bar of the Seller Center and the Admin Panel.
// It has no Home or Search links, so the visitor never lands on the buyer side by accident.
// The only way to the buyer side is "Switch to Buyer account" in the menu.
export default function WorkspaceBar({ area }) {
  const menuRef = useRef(null);
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setUser(getCurrentUser());

    update();
    window.addEventListener("auth-updated", update);
    window.addEventListener("storage", update);

    return () => {
      window.removeEventListener("auth-updated", update);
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

  const title = area === "seller" ? "Seller Center" : "Admin Panel";
  const firstName = user ? String(user.fullName || "").split(" ")[0] : "";

  return (
    <header className="work-bar">
      {/* The logo stays inside the same area */}
      <Link href={`/${area}`} className="auth-logo">
        <img src="/images/logo.png" alt="QAVIRO Logo" className="logo-image" />
        <span className="logo">QAVIRO</span>
      </Link>

      <span className="work-title">{title}</span>

      {user && (
        <div className="nav-links">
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

                <Link href="/">🛍️ Switch to Buyer account</Link>

                <Link href="/" onClick={logoutUser}>
                  🚪 Logout
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}