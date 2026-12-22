// Cart helpers (the cart lives in the browser for now; Supabase comes later)

export function formatPrice(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-US");
}

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    return fallback;
  }
}

export function getCart() {
  return read("qaviroCart", []);
}

export function saveCart(cart) {
  localStorage.setItem("qaviroCart", JSON.stringify(cart));
  window.dispatchEvent(new Event("cart-updated"));
}

export function clearCart() {
  localStorage.removeItem("qaviroCart");
  window.dispatchEvent(new Event("cart-updated"));
}

export function getBuyNow() {
  return read("qaviroBuyNow", null);
}

export function setBuyNow(item) {
  localStorage.setItem("qaviroBuyNow", JSON.stringify(item));
}

export function clearBuyNow() {
  localStorage.removeItem("qaviroBuyNow");
}