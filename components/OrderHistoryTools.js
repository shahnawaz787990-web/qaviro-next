"use client";

import { useEffect, useState } from "react";
import { getOrders, deleteOrders, paymentStatusOf, PAYMENT_LABELS } from "@/lib/orders";

const RANGES = [
  { value: "1m", label: "Older than 1 month", days: 30 },
  { value: "3m", label: "Older than 3 months", days: 90 },
  { value: "6m", label: "Older than 6 months", days: 180 },
  { value: "1y", label: "Older than 1 year", days: 365 },
  { value: "days", label: "Older than ... days (you type the number)" },
  { value: "before", label: "Before a date (you pick the date)" },
  { value: "custom", label: "Between two dates" },
  { value: "all", label: "All orders" },
];

// Makes an Excel (CSV) file of the given orders
function downloadCsv(list) {
  const header = [
    "Order ID",
    "Date",
    "Customer",
    "Phone",
    "Country",
    "City",
    "Address",
    "Payment method",
    "Payment status",
    "Order status",
    "Items",
    "Subtotal",
    "Delivery",
    "Total",
    "Transaction ID",
    "Cancel reason",
  ];

  const rows = list.map((order) => {
    const c = order.customer || {};

    return [
      order.id,
      order.createdAt,
      c.name,
      c.phone,
      c.countryName,
      c.city,
      c.address,
      c.payment,
      PAYMENT_LABELS[paymentStatusOf(order)],
      order.status,
      order.items.map((item) => `${item.name} x ${item.quantity}`).join("; "),
      order.subtotal,
      order.delivery === null ? "To be confirmed" : order.delivery,
      order.total,
      order.transactionId || c.transactionId,
      order.cancelReason,
    ];
  });

  const text = [header, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `qaviro-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Backup and delete old orders (shown to the admin)
export default function OrderHistoryTools() {
  const [orders, setOrders] = useState([]);
  const [range, setRange] = useState("1m");
  const [days, setDays] = useState("30");
  const [beforeDate, setBeforeDate] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [includeActive, setIncludeActive] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const load = () => setOrders(getOrders());

    load();
    window.addEventListener("orders-updated", load);
    window.addEventListener("storage", load);

    return () => {
      window.removeEventListener("orders-updated", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  function matches(order) {
    const finished = order.status === "delivered" || order.status === "cancelled";

    // Orders that are still in progress are kept unless the box is ticked
    if (!includeActive && !finished) return false;

    if (range === "all") return true;

    const created = new Date(order.createdAt).getTime();

    if (range === "days") {
      const number = Number(days);
      if (!number || number < 1) return false;

      return created < Date.now() - number * 86400000;
    }

    if (range === "before") {
      if (!beforeDate) return false;

      return created < new Date(beforeDate + "T00:00:00").getTime();
    }

    if (range === "custom") {
      if (!from && !to) return false;

      const start = from ? new Date(from + "T00:00:00").getTime() : -Infinity;
      const end = to ? new Date(to + "T23:59:59").getTime() : Infinity;

      return created >= start && created <= end;
    }

    const option = RANGES.find((item) => item.value === range);
    return created < Date.now() - option.days * 86400000;
  }

  const matching = orders.filter(matches);

  function handleDelete() {
    const ok = window.confirm(
      `Delete ${matching.length} orders?\n\nThey will also disappear from the sellers' lists and the customers' order pages. This cannot be undone.`
    );

    if (!ok) return;

    deleteOrders(matching.map((order) => order.id));
    setMessage(`${matching.length} orders deleted.`);
    setTimeout(() => setMessage(""), 6000);
  }

  return (
    <details className="history-tools">
      <summary>🗑 Order history: backup and delete</summary>

      <div className="history-body">
        <div className="history-row">
          <label htmlFor="history-range">Orders:</label>
          <select id="history-range" value={range} onChange={(event) => setRange(event.target.value)}>
            {RANGES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {range === "days" && (
          <div className="history-row">
            <label htmlFor="history-days">Orders older than</label>
            <input
              type="number"
              id="history-days"
              min="1"
              value={days}
              onChange={(event) => setDays(event.target.value)}
              style={{ width: 90 }}
            />
            <span>days</span>
          </div>
        )}

        {range === "before" && (
          <div className="history-row">
            <label htmlFor="history-before">Orders before</label>
            <input
              type="date"
              id="history-before"
              value={beforeDate}
              onChange={(event) => setBeforeDate(event.target.value)}
            />
          </div>
        )}

        {range === "custom" && (
          <div className="history-row">
            <label htmlFor="history-from">From:</label>
            <input type="date" id="history-from" value={from} onChange={(event) => setFrom(event.target.value)} />
            <label htmlFor="history-to">To:</label>
            <input type="date" id="history-to" value={to} onChange={(event) => setTo(event.target.value)} />
          </div>
        )}

        <label className="history-row" style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={includeActive}
            onChange={(event) => setIncludeActive(event.target.checked)}
          />
          <span>Also include orders that are still in progress (New, Confirmed, Shipped)</span>
        </label>

        <p className="history-count">
          {matching.length} {matching.length === 1 ? "order matches" : "orders match"}
          {includeActive ? "" : " (only Delivered and Cancelled orders)"}
        </p>

        <div className="history-row">
          <button
            type="button"
            className="todo-go"
            disabled={matching.length === 0}
            onClick={() => downloadCsv(matching)}
          >
            ⬇ Download backup (CSV)
          </button>

          <button
            type="button"
            className="reject-btn"
            disabled={matching.length === 0}
            onClick={handleDelete}
          >
            🗑 Delete these orders
          </button>
        </div>

        <p className="order-date">
          Tip: download the backup first. Deleting also removes the orders from the
          sellers&apos; lists and the customers&apos; order pages.
        </p>

        {message && <div className="seller-notice">{message}</div>}
      </div>
    </details>
  );
}