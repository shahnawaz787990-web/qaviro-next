import { store } from "./store";

// Temporary: orders are saved in this browser only. Supabase will replace these functions.

const KEY = "qaviroOrders";

export function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    return [];
  }
}

function save(orders) {
  localStorage.setItem(KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event("orders-updated"));
}

export function getOrder(id) {
  return getOrders().find((order) => order.id === id) || null;
}

// New orders go to the top of the list
export function saveOrder(order) {
  save([order, ...getOrders()]);
}

// Change any fields of one order
export function updateOrder(id, changes) {
  save(getOrders().map((order) => (order.id === id ? { ...order, ...changes } : order)));
}

export function updateOrderStatus(id, status) {
  updateOrder(id, { status });
}

// The admin cancels an order (for example if it is unsafe or fake)
export function cancelOrder(id, reason) {
  updateOrder(id, {
    status: "cancelled",
    cancelReason: reason || "This order was cancelled by the store.",
    cancelledAt: new Date().toISOString(),
  });
}

/* ---------- Orders of one seller ----------
   Every item of an order has the email of its seller (items of the shop itself have none).
   A seller sees only the orders that contain his items, and only his own items. */

function clean(email) {
  return String(email || "").toLowerCase();
}

export function sellerItems(order, email) {
  return order.items.filter((item) => clean(item.sellerEmail) === clean(email));
}

export function getSellerOrders(email) {
  return getOrders().filter((order) => sellerItems(order, email).length > 0);
}

// Every seller has his own status for an order: new, confirmed, shipped or delivered
export function sellerStatusOf(order, email) {
  return (order.sellerStatus && order.sellerStatus[clean(email)]) || "new";
}

export function updateSellerStatus(id, email, status) {
  const order = getOrder(id);
  if (!order) return;

  updateOrder(id, {
    sellerStatus: { ...(order.sellerStatus || {}), [clean(email)]: status },
  });
}

export function countSellerNewOrders(email) {
  return getSellerOrders(email).filter(
    (order) => order.status !== "cancelled" && sellerStatusOf(order, email) === "new"
  ).length;
}

/* ---------- Payment status ----------
   cod       = pay in cash on delivery
   awaiting  = customer has not paid yet (a timer is running)
   review    = customer says he paid, the admin is checking
   paid      = the admin confirmed the payment
   failed    = the admin could not find the payment
   expired   = the customer did not pay in time
*/

export const PAYMENT_LABELS = {
  cod: "Pay on delivery",
  awaiting: "Awaiting payment",
  review: "Payment under review",
  paid: "Paid",
  failed: "Payment failed",
  expired: "Payment time ended",
};

export function paymentStatusOf(order) {
  if (order.paymentStatus) {
    return order.paymentStatus;
  }

  // Older orders (made before payment statuses existed)
  return order.customer && order.customer.payment === "Cash on Delivery" ? "cod" : "review";
}

export function newDeadline() {
  const minutes = store.paymentWindowMinutes || 120;
  return new Date(Date.now() + minutes * 60000).toISOString();
}

// The customer says "I have paid" and gives the Transaction ID
export function submitTransactionId(id, transactionId) {
  updateOrder(id, {
    paymentStatus: "review",
    transactionId,
    paymentNote: "",
    paidClaimedAt: new Date().toISOString(),
  });
}

// "Try again": a new timer starts
export function retryPayment(id) {
  updateOrder(id, {
    paymentStatus: "awaiting",
    transactionId: "",
    paymentNote: "",
    paymentDeadline: newDeadline(),
  });
}

// The admin checked the money
export function markPaid(id) {
  updateOrder(id, {
    paymentStatus: "paid",
    paymentNote: "",
    paidAt: new Date().toISOString(),
  });
}

export function markPaymentFailed(id, reason) {
  updateOrder(id, {
    paymentStatus: "failed",
    paymentNote: reason || "We could not find your payment.",
  });
}

// Orders that need the admin's attention: new orders, or payments waiting to be checked
export function countNewOrders() {
  return getOrders().filter(
    (order) => order.status === "new" || paymentStatusOf(order) === "review"
  ).length;
}


// The admin deletes old orders (for example orders older than one month)
export function deleteOrders(ids) {
  const remove = new Set(ids);
  save(getOrders().filter((order) => !remove.has(order.id)));
}