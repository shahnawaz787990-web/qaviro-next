import { Suspense } from "react";
import OrderView from "@/components/OrderView";

export const metadata = {
  title: "Your Order - QAVIRO",
};

export default function OrderPage() {
  return (
    <section className="section">
      <Suspense fallback={<p>Loading...</p>}>
        <OrderView />
      </Suspense>
    </section>
  );
}