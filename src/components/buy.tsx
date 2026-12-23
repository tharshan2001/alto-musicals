"use client";
import { isStatic } from "@/lib/static";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { qtyOf, setQty, useCart } from "@/lib/cart";

export function Buy({ id }: { id: number }) {
  const router = useRouter();
  const qty = useCart()?.find((l) => l.id === id)?.qty ?? 0;
  return (
    <>
      <div className="actions">
        {!isStatic && <button className="btn red" onClick={() => { if (!qtyOf(id)) setQty(id, 1); router.push("/checkout"); }}>Buy now</button>}
        <button className={isStatic ? "btn red" : "btn"} onClick={() => setQty(id, qtyOf(id) + 1)}><CartIcon />Add to cart</button>
      </div>
      {qty > 0 && <p className="saved" role="status">{qty} in your cart{!isStatic && <> · <Link href="/cart">View cart</Link></>}</p>}
    </>
  );
}

export function AddButton({ id, name }: { id: number; name: string }) {
  const qty = useCart()?.find((l) => l.id === id)?.qty ?? 0;
  return (
    <button className={qty ? "add added" : "add"} onClick={() => setQty(id, qtyOf(id) + 1)}
      aria-label={qty ? `Add another ${name} to cart, ${qty} in cart` : `Add ${name} to cart`}>
      <CartIcon added={qty > 0} />
      <span>{qty ? `${qty} added` : "Add"}</span>
    </button>
  );
}

/** A trolley with a plus, or with a tick once the item is in the cart. */
function CartIcon({ added }: { added?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8" /><circle cx="10" cy="21" r="1" /><circle cx="18" cy="21" r="1" />
      <path d={added ? "m10 8 3 3 5-6" : "M14 4v7M10.5 7.5h7"} />
    </svg>
  );
}
