"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getRequest, submitRequest } from "@/lib/sellers";
import { countries, getCountryName } from "@/lib/countries";

export default function BecomeSellerPage() {
  const router = useRouter();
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

    return () => {
      window.removeEventListener("sellers-updated", load);
      window.removeEventListener("auth-updated", load);
    };
  }, []);

  // Already approved? Go to the seller page
  useEffect(() => {
    if (request && request.status === "approved") {
      router.replace("/seller");
    }
  }, [request, router]);

  function handleSubmit(event) {
    event.preventDefault();

    const f = Object.fromEntries(new FormData(event.currentTarget));

    // Payment methods are added later by the seller, from the seller dashboard
    submitRequest(user, {
      shopName: f.shopName.trim(),
      phone: f.phone.trim(),
      country: getCountryName(f.country),
      city: f.city.trim(),
      address: f.address.trim(),
      about: f.about.trim(),
      payments: {},
    });
  }

  if (!ready) {
    return null;
  }

  if (!user) {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">🏪</div>
          <h2>Become a Seller</h2>
          <p>Please login or create a buyer account first.</p>
          <Link href="/login" className="cart-btn success-btn">
            Login
          </Link>{" "}
          <Link
            href="/register"
            className="buy-btn success-btn"
            style={{ display: "inline-block", width: "auto" }}
          >
            Sign Up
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
          <p>The admin account does not need a seller request.</p>
          <Link href="/admin" className="cart-btn success-btn">
            Open Admin Panel
          </Link>
        </div>
      </section>
    );
  }

  if (request && request.status === "pending") {
    return (
      <section className="section">
        <div className="success-box">
          <div className="success-icon">⏳</div>
          <h2>Your seller request is under review</h2>
          <p>
            Shop: <strong>{request.shopName}</strong>
          </p>
          <p>
            We will check your details. Once it is approved, you will see
            &quot;Switch to Seller account&quot; in your account menu.
          </p>
          <Link href="/" className="cart-btn success-btn">
            Back to Home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="checkout-form" style={{ maxWidth: 720, margin: "0 auto" }}>
        <h2>Become a Seller 🏪</h2>

        {request && request.status === "rejected" && (
          <p style={{ color: "#c62828", fontWeight: "bold", marginBottom: 15 }}>
            Your last request was not approved.
            {request.note ? ` Reason: ${request.note}` : ""} You can apply again.
          </p>
        )}

        <p style={{ color: "#666", marginBottom: 10 }}>
          Tell us about your shop. The admin will review your request. You can add
          your payment methods later from your seller dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="shopName">Shop / Business Name</label>
          <input type="text" id="shopName" name="shopName" required />

          <label htmlFor="sellerPhone">Phone / WhatsApp Number</label>
          <input
            type="tel"
            id="sellerPhone"
            name="phone"
            placeholder="+92 300 1234567"
            pattern="[+]?[0-9 ]{7,16}"
            maxLength={17}
            title="Enter your phone number with country code, like +92 300 1234567"
            required
          />

          <label htmlFor="sellerCountry">Country</label>
          <select id="sellerCountry" name="country" defaultValue="PK" required>
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="sellerCity">City</label>
          <input type="text" id="sellerCity" name="city" required />

          <label htmlFor="sellerAddress">Address</label>
          <textarea id="sellerAddress" name="address" required />

          <label htmlFor="sellerAbout">What will you sell?</label>
          <textarea
            id="sellerAbout"
            name="about"
            placeholder="Example: women's clothes, mobile accessories..."
            required
          />

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 20 }}>
            <input type="checkbox" required style={{ width: "auto" }} />
            <span style={{ fontWeight: "normal" }}>
              I confirm that the information above is correct.
            </span>
          </label>

          <button type="submit" className="checkout-place-btn">
            Send Request
          </button>
        </form>
      </div>
    </section>
  );
}