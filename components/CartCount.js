"use client";

import { useEffect, useState } from "react";
import { getCart } from "@/lib/cart";

export default function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => setCount(getCart().length);

    update();
    window.addEventListener("cart-updated", update);
    window.addEventListener("storage", update);

    return () => {
      window.removeEventListener("cart-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  return <span id="cart-count">{count}</span>;
}