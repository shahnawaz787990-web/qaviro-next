"use client";

import { useEffect, useState } from "react";
import { categories } from "@/lib/products";
import { formatPrice } from "@/lib/cart";
import ShareLink from "./ShareLink";
import {
  getSellerProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  discountedPrice,
} from "@/lib/sellerProducts";

// Makes the picture smaller (max 600 px) so it fits in the browser storage
function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const max = 600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function categoryName(slug) {
  const found = categories.find((item) => item.slug === slug);
  return found ? found.name : slug;
}

function stockClass(stock) {
  if (stock <= 0) return "stock-out";
  if (stock <= 5) return "stock-low";
  return "stock-ok";
}

export default function SellerProducts({ user, initialMode = "list", onSaved }) {
  const [mode, setMode] = useState(initialMode);
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = () => setProducts(getSellerProducts(user.email));

    load();
    window.addEventListener("seller-products-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("seller-products-updated", load);
      window.removeEventListener("storage", load);
    };
  }, [user.email]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    const file = form.elements.image.files[0];
    let image = editing ? editing.image : "";

    if (file) {
      if (!file.type.startsWith("image/")) {
        setError("Please choose an image file (JPG or PNG).");
        return;
      }

      if (file.size > 8 * 1024 * 1024) {
        setError("This image is too big. Please choose an image under 8 MB.");
        return;
      }

      try {
        setSaving(true);
        image = await readImage(file);
      } catch (readError) {
        setSaving(false);
        setError("We could not read this image. Please try another one.");
        return;
      }
    }

    if (!image) {
      setSaving(false);
      setError("Please add a product image.");
      return;
    }

    const data = {
      name: f.name.trim(),
      category: f.category,
      price: Number(f.price),
      discount: Number(f.discount) || 0,
      stock: Number(f.stock),
      description: f.description.trim(),
      status: f.status,
      image,
    };

    const ok = editing ? updateProduct(editing.id, data) : addProduct(user.email, data);
    setSaving(false);

    if (!ok) {
      setError("Your browser storage is full. Use a smaller image or delete an old product.");
      return;
    }

    setEditing(null);

    if (onSaved) {
      onSaved();
    } else {
      setMode("list");
    }
  }

  function startAdd() {
    setEditing(null);
    setError("");
    setMode("form");
  }

  function startEdit(product) {
    setEditing(product);
    setError("");
    setMode("form");
  }

  function remove(product) {
    if (window.confirm(`Delete "${product.name}"?`)) {
      deleteProduct(product.id);
    }
  }

  // ---------- Add / Edit form ----------
  if (mode === "form") {
    const p = editing || {};

    return (
      <div className="checkout-form">
        <h2>{editing ? "Edit product" : "Add a new product"}</h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="p-name">Product name</label>
          <input type="text" id="p-name" name="name" defaultValue={p.name || ""} maxLength={80} required />

          <label htmlFor="p-category">Category</label>
          <select id="p-category" name="category" defaultValue={p.category || categories[0].slug} required>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="p-price">Price (Rs.)</label>
          <input type="number" id="p-price" name="price" min="1" step="1" defaultValue={p.price || ""} required />

          <label htmlFor="p-discount">Discount % (0 for no discount)</label>
          <input type="number" id="p-discount" name="discount" min="0" max="90" step="1" defaultValue={p.discount || 0} />

          <label htmlFor="p-stock">Stock (how many pieces you have)</label>
          <input type="number" id="p-stock" name="stock" min="0" step="1" defaultValue={p.stock === undefined ? "" : p.stock} required />

          <label htmlFor="p-description">Description</label>
          <textarea id="p-description" name="description" defaultValue={p.description || ""} required />

          <label htmlFor="p-image">
            Product image {editing ? "(leave empty to keep the old one)" : ""}
          </label>
          <input type="file" id="p-image" name="image" accept="image/*" />
          {editing && editing.image && (
            <img src={editing.image} alt="Current product" className="prod-preview" />
          )}

          <label htmlFor="p-status">Visibility</label>
          <select id="p-status" name="status" defaultValue={p.status || "active"}>
            <option value="active">Active (customers can buy it)</option>
            <option value="hidden">Hidden (only you can see it)</option>
          </select>

          {error && <p className="confirm-msg bad">{error}</p>}

          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button type="submit" className="checkout-place-btn" style={{ marginTop: 0 }} disabled={saving}>
              {saving ? "Saving..." : editing ? "Save changes" : "Add product"}
            </button>
            <button
              type="button"
              className="buy-btn"
              style={{ marginTop: 0, width: "auto", padding: "0 24px" }}
              onClick={() => (onSaved ? onSaved() : setMode("list"))}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ---------- Product list ----------
  const query = search.trim().toLowerCase();
  const shown = query
    ? products.filter((item) => item.name.toLowerCase().includes(query))
    : products;

  return (
    <div className="dash-card">
      <div className="dash-card-head">
        <h2>My Products ({products.length})</h2>
        <button type="button" className="cart-btn" style={{ width: "auto", padding: "10px 20px" }} onClick={startAdd}>
          ➕ Add product
        </button>
      </div>

      {products.length > 0 && (
        <input
          type="search"
          className="prod-search"
          placeholder="Search your products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}

      {products.length === 0 && (
        <p className="empty-message" style={{ boxShadow: "none" }}>
          You have not added any product yet. Click &quot;Add product&quot; to start selling.
        </p>
      )}

      {shown.length > 0 && (
        <div className="prod-table">
          <div className="prod-head">
            <span></span>
            <span>Product</span>
            <span>Price</span>
            <span>Stock</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {shown.map((item) => (
            <div className="prod-row" key={item.id}>
              <img src={item.image} alt={item.name} className="prod-thumb" />

              <div className="prod-name">
                <strong>{item.name}</strong>
                <span>{categoryName(item.category)}</span>
              </div>

              <div>
                {item.discount > 0 ? (
                  <>
                    <s style={{ color: "#999", fontSize: 12 }}>{formatPrice(item.price)}</s>
                    <br />
                    <strong>{formatPrice(discountedPrice(item))}</strong>{" "}
                    <span className="disc-badge">-{item.discount}%</span>
                  </>
                ) : (
                  <strong>{formatPrice(item.price)}</strong>
                )}
              </div>

              <div>
                <span className={`stock-badge ${stockClass(item.stock)}`}>
                  {item.stock <= 0 ? "Out of stock" : `${item.stock} in stock`}
                </span>
              </div>

              <div>
                <span className={`status-badge ${item.status === "active" ? "approved" : "pending"}`}>
                  {item.status === "active" ? "Active" : "Hidden"}
                </span>
              </div>

              <div className="prod-actions">
                <ShareLink id={item.id} />
                <button type="button" onClick={() => startEdit(item)}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateProduct(item.id, { status: item.status === "active" ? "hidden" : "active" })
                  }
                >
                  {item.status === "active" ? "Hide" : "Show"}
                </button>
                <button type="button" className="danger" onClick={() => remove(item)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}