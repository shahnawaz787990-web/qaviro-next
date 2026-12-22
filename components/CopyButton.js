"use client";

import { useState } from "react";

// Small "Copy" button for account numbers
export default function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="copy-btn" onClick={copy}>
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}