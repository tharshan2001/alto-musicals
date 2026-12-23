import { CartView } from "@/components/checkout";
import { cartItems, content } from "@/lib/db";

export const metadata = { title: "Cart" };

export default function Page() {
  const c = content();
  return (
    <div className="checkout">
      <h2>Cart</h2>
      <CartView items={cartItems()} fees={{ jaffna: c.delivery_jaffna, other: c.delivery_other }} />
    </div>
  );
}
