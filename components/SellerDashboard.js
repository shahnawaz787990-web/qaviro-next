"use client";

import { useEffect, useState } from "react";
import { getSellerProducts } from "@/lib/sellerProducts";
import { getSellerOrders, sellerItems, countSellerNewOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/cart";
import SellerProducts from "./SellerProducts";
import SellerPayments from "./SellerPayments";
import SellerOrders from "./SellerOrders";

const MENU = [
  { id: "overview", icon: "🏠", label: "Dashboard" },
  { id: "products", icon: "📦", label: "My Products" },
  { id: "add", icon: "➕", label: "Add Product" },
  { id: "orders", icon: "🧾", label: "Orders" },
  { id: "payments", icon: "💳", label: "Payment Methods" },
  { id: "profile", icon: "🏪", label: "Shop Profile" },
];

export default function SellerDashboard({ user, request }) {
  const [tab, setTab] = useState("overview");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newOrders, setNewOrders] = useState(0);

  useEffect(() => {
    const load = () => {
      setProducts(getSellerProducts(user.email));
      setOrders(getSellerOrders(user.email));
      setNewOrders(countSellerNewOrders(user.email));
    };

    load();
    window.addEventListener("seller-products-updated", load);
    window.addEventListener("orders-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("seller-products-updated", load);
      window.removeEventListener("orders-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [user.email]);

  const p = request.payments || {};
  const hasPayment = Boolean(
    (p.easypaisa && p.easypaisa.number) ||
      (p.jazzcash && p.jazzcash.number) ||
      (p.bank && p.bank.accountNumber)
  );

  const lowStock = products.filter((item) => item.stock <= 5).length;

  // Total of the seller's own items in orders that were not cancelled
  const sales = orders
    .filter((order) => order.status !== "cancelled")
    .reduce(
      (sum, order) =>
        sum + sellerItems(order, user.email).reduce((s, item) => s + item.price * item.quantity, 0),
      0
    );

  const todo = [
    
    {
      done: hasPayment,
      text: "Add a payment method",
      action: () => setTab("payments"),
    },
    {
      done: products.length > 0,
      text: "Add your first product (it goes live at once)",
      action: () => setTab("add"),
    },
  ];

  return (
    <div className="dash">
      {/* ---------- Left menu ---------- */}
      <aside className="dash-side">
        <div className="dash-shop">
          <h3>{request.shopName}</h3>
          <span>{user.email}</span>
        </div>

        <nav className="dash-menu">
          {MENU.map((item) => (
            <button
              type="button"
              key={item.id}
              className={tab === item.id ? "active" : ""}
              onClick={() => setTab(item.id)}
            >
              <span>{item.icon}</span> {item.label}
              {item.id === "orders" && newOrders > 0 && (
                <span className="order-badge">{newOrders}</span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* ---------- Main part ---------- */}
      <div className="dash-main">
        {tab === "overview" && (
          <>
            <div className="dash-card">
              <div className="dash-card-head">
                <div>
                  <h2>Welcome, {request.shopName} 👋</h2>
                  <p style={{ color: "#777", marginTop: 4 }}>
                    This is your seller dashboard. Manage your products and orders here.
                  </p>
                </div>
                
              </div>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-icon">📦</div>
                <strong>{products.length}</strong>
                <span>Total products</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🧾</div>
                <strong>{orders.length}</strong>
                <span>Orders ({newOrders} new)</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <strong style={{ fontSize: 22 }}>{formatPrice(sales)}</strong>
                <span>Total sales</span>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⚠️</div>
                <strong>{lowStock}</strong>
                <span>Low or no stock</span>
              </div>
            </div>

            <div className="dash-card">
              <h2 style={{ marginBottom: 14 }}>Get started</h2>

              {todo.map((item) => (
                <div className="todo-row" key={item.text}>
                  <span className={item.done ? "todo-check done" : "todo-check"}>
                    {item.done ? "✓" : ""}
                  </span>
                  <span className="todo-text">{item.text}</span>
                  {!item.done && item.action && (
                    <button type="button" className="todo-go" onClick={item.action}>
                      Do it now
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "products" && <SellerProducts key="list" user={user} initialMode="list" />}

        {tab === "add" && (
          <SellerProducts
            key="add"
            user={user}
            initialMode="form"
            onSaved={() => setTab("products")}
          />
        )}

        {tab === "orders" && <SellerOrders user={user} />}

        {tab === "payments" && <SellerPayments user={user} request={request} />}

        {tab === "profile" && (
          <div className="dash-card">
            <h2 style={{ marginBottom: 14 }}>Shop profile</h2>

            <div className="order-grid">
              <div>
                <h4>Shop name</h4>
                <p>{request.shopName}</p>
                <h4 style={{ marginTop: 12 }}>Owner</h4>
                <p>{request.userName}</p>
                <p>{user.email}</p>
              </div>
              <div>
                <h4>Contact</h4>
                <p>{request.phone}</p>
                <p>{[request.address, request.city, request.country].filter(Boolean).join(", ")}</p>
              </div>
              <div>
                <h4>What you sell</h4>
                <p>{request.about}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}