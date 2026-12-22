// Temporary: seller products are saved in this browser only. Supabase will replace these functions.

const KEY = "qaviroSellerProducts";

export function getAllSellerProducts() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    return [];
  }
}

export function getSellerProducts(email) {
  const clean = String(email || "").toLowerCase();
  return getAllSellerProducts().filter((product) => product.sellerEmail === clean);
}

// Returns false when the browser storage is full
function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (error) {
    return false;
  }

  window.dispatchEvent(new Event("seller-products-updated"));
  return true;
}

export function addProduct(email, data) {
  const product = {
    id: "SP" + Date.now(),
    sellerEmail: String(email).toLowerCase(),
    createdAt: new Date().toISOString(),
    ...data,
  };

  return save([product, ...getAllSellerProducts()]);
}

export function updateProduct(id, changes) {
  return save(
    getAllSellerProducts().map((product) =>
      product.id === id ? { ...product, ...changes } : product
    )
  );
}

export function deleteProduct(id) {
  return save(getAllSellerProducts().filter((product) => product.id !== id));
}

// Price after the discount
export function discountedPrice(product) {
  return Math.round((product.price * (100 - (product.discount || 0))) / 100);
}