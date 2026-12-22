// Temporary: seller requests are saved in this browser only. Supabase will replace these functions.

const KEY = "qaviroSellerRequests";

export function getRequests() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    return [];
  }
}

function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("sellers-updated"));
}

export function getRequest(email) {
  const clean = String(email || "").toLowerCase();
  return getRequests().find((request) => request.userEmail === clean) || null;
}

// "none" | "pending" | "approved" | "rejected"
export function getSellerStatus(email) {
  const request = getRequest(email);
  return request ? request.status : "none";
}

// A buyer asks to become a seller (sending again replaces an older request)
export function submitRequest(user, data) {
  const email = user.email.toLowerCase();
  const others = getRequests().filter((request) => request.userEmail !== email);

  save([
    {
      userEmail: email,
      userName: user.fullName,
      status: "pending",
      submittedAt: new Date().toISOString(),
      note: "",
      ...data,
    },
    ...others,
  ]);
}

// The admin approves or rejects
export function setRequestStatus(email, status, note = "") {
  save(
    getRequests().map((request) =>
      request.userEmail === email
        ? { ...request, status, note, decidedAt: new Date().toISOString() }
        : request
    )
  );
}

// The seller adds or changes his own payment methods
export function savePayments(email, payments) {
  const clean = String(email || "").toLowerCase();

  save(
    getRequests().map((request) =>
      request.userEmail === clean ? { ...request, payments } : request
    )
  );
}

export function countPendingRequests() {
  return getRequests().filter((request) => request.status === "pending").length;
}