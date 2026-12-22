import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "shahnawaz787990@gmail.com")
  .trim()
  .toLowerCase();
const FROM_EMAIL = process.env.FROM_EMAIL || "QAVIRO <orders@qaviro.com>";

function cleanEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { orderId, total, customer = {}, items = [] } = body || {};

    if (!orderId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Invalid order payload" },
        { status: 400 }
      );
    }

    const bySeller = new Map();
    const storeItems = [];

    for (const item of items) {
      const sellerEmail = cleanEmail(item.sellerEmail);
      if (!sellerEmail) {
        storeItems.push(item);
        continue;
      }
      const list = bySeller.get(sellerEmail) || [];
      list.push(item);
      bySeller.set(sellerEmail, list);
    }

    const jobs = [];

    for (const [sellerEmail, sellerItems] of bySeller.entries()) {
      const lines = sellerItems
        .map((i) => `- ${i.name} x ${i.quantity} (Rs. ${Number(i.price || 0) * Number(i.quantity || 1)})`)
        .join("\n");

      // 1) Seller ko uske order ki mail
      jobs.push({
        to: sellerEmail,
        subject: `New Order ${orderId} - QAVIRO Seller Center`,
        text:
          `A new order (${orderId}) has been placed for your shop.\n` +
          `Accept and fulfill it from Seller Center -> Orders.\n\n` +
          `Items:\n${lines}\n\n` +
          `Buyer: ${customer.name || "Customer"} (${customer.phone || ""})\n` +
          `Address: ${customer.address || ""}, ${customer.city || ""}, ${customer.countryName || ""}`,
      });

      // 2) Agar seller admin nahi hai to sirf admin ko extra sale alert
      if (sellerEmail !== ADMIN_EMAIL) {
        jobs.push({
          to: ADMIN_EMAIL,
          subject: `Seller Sale Alert: Order ${orderId} (${sellerEmail})`,
          text:
            `Seller ${sellerEmail} received order ${orderId}.\n` +
            `Order Total: Rs. ${Number(total || 0)}\n\nItems:\n${lines}`,
        });
      }
    }

    // Store/admin ke apne items -> sirf admin ko
    if (storeItems.length > 0 || bySeller.size === 0) {
      const lines = storeItems
        .map((i) => `- ${i.name} x ${i.quantity} (Rs. ${Number(i.price || 0) * Number(i.quantity || 1)})`)
        .join("\n");

      jobs.push({
        to: ADMIN_EMAIL,
        subject: `Store Order ${orderId} - QAVIRO Admin`,
        text:
          `New store order ${orderId} (Total: Rs. ${Number(total || 0)}).\n` +
          (lines ? `Items:\n${lines}` : ""),
      });
    }

    // Deduplicate exact (to + subject)
    const uniqueJobs = Array.from(
      new Map(jobs.map((j) => [`${j.to}::${j.subject}`, j])).values()
    );

    if (!resend) {
      return NextResponse.json({
        ok: true,
        simulated: true,
        queued: uniqueJobs.length,
      });
    }

    const results = await Promise.allSettled(
      uniqueJobs.map((job) =>
        resend.emails.send({
          from: FROM_EMAIL,
          to: job.to,
          subject: job.subject,
          text: job.text,
        })
      )
    );

    const sent = results.filter((r) => r.status === "fulfilled").length;
    return NextResponse.json({ ok: true, sent, totalJobs: uniqueJobs.length });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: "Notification failed" },
      { status: 500 }
    );
  }
}
