"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

// "Continue Shopping": goes back to the page the visitor came from
export default function BackLink({ children }) {
  const router = useRouter();

  function goBack(event) {
    if (window.history.length > 1) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link href="/" onClick={goBack}>
      {children}
    </Link>
  );
}