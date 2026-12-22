import Link from "next/link";
import { store } from "@/lib/store";

export default function Footer() {
  const supportText = "Hello QAVIRO, I need support / I have a complaint.";
  const supportLink = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(supportText)}`;

  return (
    <footer>
      <h2>QAVIRO</h2>
      <p>Your Online Shopping Marketplace</p>

      <div className="footer-links">
        <Link href="/about">About Us</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/returns">Return Policy</Link>
        <Link href="/privacy">Privacy Policy</Link>
      </div>

      <div className="footer-support">
        <h3>Support &amp; Complaints</h3>
        <p>Need help or want to make a complaint? Message us on WhatsApp.</p>
        <a href={supportLink} target="_blank" rel="noreferrer" className="footer-whatsapp">
          💬 WhatsApp Support
        </a>
      </div>

      <p>© 2026 QAVIRO. All Rights Reserved.</p>
    </footer>
  );
}