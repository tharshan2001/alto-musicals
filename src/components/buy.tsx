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
        <button className={isStatic ? "btn red" : "btn"} onClick={() => setQty(id, qtyOf(id) + 1)}>Add to cart</button>
      </div>
      {qty > 0 && <p className="saved" role="status">{qty} in your cart{!isStatic && <> · <Link href="/cart">View cart</Link></>}</p>}
    </>
  );
}

export function AddButton({ id, name }: { id: number; name: string }) {
  const qty = useCart()?.find((l) => l.id === id)?.qty ?? 0;
  return (
    <button className="btn red" onClick={() => setQty(id, qtyOf(id) + 1)} aria-label={`Add ${name} to cart`}>
      {qty ? `Added (${qty}) +` : "Add to cart"}
    </button>
  );
}
