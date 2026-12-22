import { store } from "@/lib/store";

export const metadata = {
  title: "Contact Us - QAVIRO",
};

export default function ContactPage() {
  return (
    <section className="section">
      <div className="info-page">
        <h1>Contact Us</h1>
        <p>Questions or a complaint about an order? We are happy to help.</p>

        <h2>WhatsApp</h2>
        <p>
          <a href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer">
            Chat with us on WhatsApp
          </a>
        </p>

        <h2>Phone</h2>
        <p>{store.phone}</p>

        <h2>Email</h2>
        <p>{store.email}</p>

        <h2>Address</h2>
        <p>{store.address}</p>
      </div>
    </section>
  );
}