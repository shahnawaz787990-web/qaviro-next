"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CartCount from "./CartCount";
import AuthLinks from "./AuthLinks";
import SearchBox from "./SearchBox";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Page change hone par mobile menu khud band ho jaye
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <nav className="navbar">
      <div className="nav-top">
        <Link href="/" className="logo-area" style={{ textDecoration: "none" }}>
          <img src="/images/logo.png" alt="QAVIRO Logo" className="logo-image" />
          <span className="logo">QAVIRO</span>
        </Link>

        {/* Mobile par right side par Cart + Menu button */}
        <div className="mobile-actions">
          <Link href="/cart" className="mobile-cart" aria-label="Cart">
            🛒 <CartCount />
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <SearchBox />

      <div className={menuOpen ? "nav-links open" : "nav-links"}>
        <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link href="/#featured" onClick={() => setMenuOpen(false)}>Products</Link>
        <Link href="/#categories" onClick={() => setMenuOpen(false)}>Categories</Link>
        <Link href="/cart" className="desktop-cart" onClick={() => setMenuOpen(false)}>
          Cart 🛒 <CartCount />
        </Link>
        <AuthLinks />
      </div>
    </nav>
  );
}
