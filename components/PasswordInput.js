"use client";

import { useState } from "react";

// Password box with the 👁️ show / hide button
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <div className="password-field">
      <input {...props} type={show ? "text" : "password"} />
      <button
        type="button"
        className="eye-btn"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? "🙈" : "👁️"}
      </button>
    </div>
  );
}