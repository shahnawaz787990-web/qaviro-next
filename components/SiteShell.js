"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WorkspaceBar from "./WorkspaceBar";

// Login and Sign Up: only a small logo (no search bar or menu).
// Seller Center and Admin Panel: their own top bar (no Home or Search links).
// All other pages: the normal navbar and footer.
const AUTH_PAGES = ["/login", "/register"];

function isArea(pathname, area) {
  return pathname === area || pathname.startsWith(area + "/");
}

export default function SiteShell({ navbar, footer, children }) {
  const pathname = usePathname();

  if (AUTH_PAGES.includes(pathname)) {
    return (
      <>
        <header className="auth-header">
          <Link href="/" className="auth-logo">
            <img src="/images/logo.png" alt="QAVIRO Logo" className="logo-image" />
            <span className="logo">QAVIRO</span>
          </Link>
        </header>

        {children}

        <div className="auth-footer">
          © 2026 QAVIRO. All Rights Reserved.
          <br />
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/contact">Help</Link>
          <Link href="/">Back to shop</Link>
        </div>
      </>
    );
  }

  if (isArea(pathname, "/seller") || isArea(pathname, "/admin")) {
    return (
      <>
        <WorkspaceBar area={isArea(pathname, "/seller") ? "seller" : "admin"} />
        {children}
      </>
    );
  }

  return (
    <>
      {navbar}
      {children}
      {footer}
    </>
  );
}