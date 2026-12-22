import { store } from "./store";

// Temporary accounts, stored in this browser only. Supabase will replace this later.

async function hashPassword(password) {
  // crypto.subtle only works on localhost / https
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    return "plain:" + password;
  }

  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("qaviroUsers")) || [];
  } catch (error) {
    return [];
  }
}

// The person who is logged in right now (or null)
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("qaviroCurrentUser"));
  } catch (error) {
    return null;
  }
}

// The admin (owner) account is the one with the email written in lib/store.js
export function isAdmin(user) {
  return Boolean(
    user &&
      user.email &&
      user.email.toLowerCase() === store.adminEmail.toLowerCase()
  );
}

function setCurrentUser(user) {
  localStorage.setItem("qaviroCurrentUser", JSON.stringify(user));
  window.dispatchEvent(new Event("auth-updated"));
}

export function logoutUser() {
  localStorage.removeItem("qaviroCurrentUser");
  window.dispatchEvent(new Event("auth-updated"));
}

// Sign up also logs the new user in right away
export async function registerUser({ fullName, email, phone, password }) {
  const users = getUsers();
  const cleanEmail = email.trim().toLowerCase();

  if (users.some((user) => user.email === cleanEmail)) {
    return { ok: false, error: "This email is already registered. Please login." };
  }

  users.push({
    fullName,
    email: cleanEmail,
    phone,
    passwordHash: await hashPassword(password),
  });

  localStorage.setItem("qaviroUsers", JSON.stringify(users));
  setCurrentUser({ fullName, email: cleanEmail });

  return { ok: true };
}

export async function loginUser(email, password) {
  const user = getUsers().find((u) => u.email === email.trim().toLowerCase());

  if (!user) {
    return {
      ok: false,
      notRegistered: true,
      error: "Account not registered. Please sign up first.",
    };
  }

  if (user.passwordHash !== (await hashPassword(password))) {
    return { ok: false, error: "Incorrect password. Please try again." };
  }

  setCurrentUser({ fullName: user.fullName, email: user.email });
  return { ok: true };
}