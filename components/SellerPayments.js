"use client";

import { useState } from "react";
import { savePayments } from "@/lib/sellers";

// A method is "half filled" when some boxes have text and some are empty
function isPartial(values) {
  const filled = values.filter(Boolean).length;
  return filled > 0 && filled < values.length;
}

export default function SellerPayments({ user, request }) {
  const [message, setMessage] = useState(null);

  const p = request.payments || {};
  const ep = p.easypaisa || {};
  const jc = p.jazzcash || {};
  const bank = p.bank || {};

  function handleSubmit(event) {
    event.preventDefault();

    const f = Object.fromEntries(new FormData(event.currentTarget));

    const payments = {
      easypaisa: { title: f.epTitle.trim(), number: f.epNumber.trim() },
      jazzcash: { title: f.jcTitle.trim(), number: f.jcNumber.trim() },
      bank: {
        bankName: f.bankName.trim(),
        title: f.bankTitle.trim(),
        accountNumber: f.bankAccount.trim(),
        iban: f.bankIban.trim(),
      },
    };

    if (isPartial([payments.easypaisa.title, payments.easypaisa.number])) {
      setMessage({ type: "bad", text: "Please fill both boxes of EasyPaisa, or leave it empty." });
      return;
    }

    if (isPartial([payments.jazzcash.title, payments.jazzcash.number])) {
      setMessage({ type: "bad", text: "Please fill both boxes of JazzCash, or leave it empty." });
      return;
    }

    if (isPartial([payments.bank.bankName, payments.bank.title, payments.bank.accountNumber])) {
      setMessage({
        type: "bad",
        text: "Please fill the bank name, account title and account number, or leave the bank empty.",
      });
      return;
    }

    savePayments(user.email, payments);
    setMessage({ type: "good", text: "Payment methods saved." });
  }

  return (
    <div className="checkout-form">
      <h2>Payment methods</h2>
      <p style={{ color: "#666", fontSize: 14 }}>
        Add where customers should send the money for your products. You need at
        least one method before you start selling.
      </p>

      <form onSubmit={handleSubmit}>
        <p className="field-title">🟢 EasyPaisa</p>
        <input type="text" name="epTitle" placeholder="Account title" defaultValue={ep.title || ""} />
        <input
          type="tel"
          name="epNumber"
          placeholder="03XXXXXXXXX"
          pattern="03[0-9]{9}"
          maxLength={11}
          title="EasyPaisa number must be like 03XXXXXXXXX"
          defaultValue={ep.number || ""}
          style={{ marginTop: 8 }}
        />

        <p className="field-title">🔴 JazzCash</p>
        <input type="text" name="jcTitle" placeholder="Account title" defaultValue={jc.title || ""} />
        <input
          type="tel"
          name="jcNumber"
          placeholder="03XXXXXXXXX"
          pattern="03[0-9]{9}"
          maxLength={11}
          title="JazzCash number must be like 03XXXXXXXXX"
          defaultValue={jc.number || ""}
          style={{ marginTop: 8 }}
        />

        <p className="field-title">🏦 Bank account</p>
        <input type="text" name="bankName" placeholder="Bank name" defaultValue={bank.bankName || ""} />
        <input
          type="text"
          name="bankTitle"
          placeholder="Account title"
          defaultValue={bank.title || ""}
          style={{ marginTop: 8 }}
        />
        <input
          type="text"
          name="bankAccount"
          placeholder="Account number"
          defaultValue={bank.accountNumber || ""}
          style={{ marginTop: 8 }}
        />
        <input
          type="text"
          name="bankIban"
          placeholder="IBAN (optional)"
          defaultValue={bank.iban || ""}
          style={{ marginTop: 8 }}
        />

        {message && <p className={`confirm-msg ${message.type}`}>{message.text}</p>}

        <button type="submit" className="checkout-place-btn">
          Save payment methods
        </button>
      </form>
    </div>
  );
}