import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="success-box">
        <div className="success-icon">🔍</div>
        <h2>Page not found</h2>
        <p>Sorry, the page you are looking for does not exist.</p>
        <Link href="/" className="cart-btn success-btn">
          Back to Home
        </Link>
      </div>
    </section>
  );
}