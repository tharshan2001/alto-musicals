import { CheckoutView } from "@/components/checkout";
import { cartItems, content } from "@/lib/db";

export const metadata = { title: "Check out" };

export default function Page() {
  const c = content();
  return (
    <div className="checkout">
      <h2>Check out</h2>
      <CheckoutView items={cartItems()} fees={{ jaffna: c.delivery_jaffna, other: c.delivery_other }} />
    </div>
  );
}
