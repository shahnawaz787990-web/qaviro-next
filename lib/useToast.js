import { useRef, useState } from "react";

// Small popup message ("Product added to cart successfully.")
export function useToast() {
  const [message, setMessage] = useState("");
  const timer = useRef(null);

  function showToast(text) {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2000);
  }

  const toast = message ? <div id="cart-toast">{message}</div> : null;

  return { showToast, toast };
}