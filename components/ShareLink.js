"use client";

import { useState } from "react";

// "Copy link" and "View" buttons for one product
export default function ShareLink({ id }) {
  const [copied, setCopied] = useState(false);

  function link() {
    return `${window.location.origin}/product/${id}`;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      window.prompt("Copy this link:", link());
    }
  }

  return (
    <>
      <button type="button" onClick={copy}>
        {copied ? "Copied ✓" : "🔗 Copy link"}
      </button>
      <button type="button" onClick={() => window.open(`/product/${id}`, "_blank")}>
        👁 View
      </button>
    </>
  );
}