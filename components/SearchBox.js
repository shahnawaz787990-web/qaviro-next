"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBox() {
  const router = useRouter();
  const [text, setText] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const query = text.trim();
    if (query) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  }

  return (
    <form className="search-box" onSubmit={handleSubmit}>
      {/* type="search" shows a small ✕ in the box to clear the text */}
      <input
        type="search"
        placeholder="Search products..."
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}