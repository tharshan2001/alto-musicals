"use client";
import { isStatic } from "@/lib/static";
import Link from "next/link";
import { useRef } from "react";
import { useCart } from "@/lib/cart";
import { price, whatsapp } from "@/lib/format";
import { CartLines, type Item, useLines } from "./checkout";

/** Header cart button and the drawer it opens. A modal <dialog> gives focus trapping and Esc for free. */
export function CartDrawer({ items, phone }: { items: Item[]; phone: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const count = useCart()?.reduce((n, l) => n + l.qty, 0) ?? 0;
  const { lines, subtotal } = useLines(items);
  const close = () => ref.current?.close();
  return (
    <>
      <button className="cart-button" onClick={() => ref.current?.showModal()} aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 7h12l1 14H5L6 7Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" />
        </svg>
        <span className="cart-word">Cart</span><span className="badge">{count}</span>
      </button>
      <dialog ref={ref} className="drawer" aria-label="Your cart" onClick={(e) => { if (e.target === ref.current) close(); }}>
        <div className="drawer-inner">
          <div className="drawer-head"><h3>Your cart</h3><button onClick={close} aria-label="Close cart">✕</button></div>
          <div className="drawer-body" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
            {lines?.length ? <CartLines lines={lines} /> : <p className="empty">Your cart is empty.</p>}
          </div>
          {!!lines?.length && (
            <div className="drawer-foot">
              <p className="drawer-total"><span>Subtotal</span><b>{price(subtotal)}</b></p>
              {isStatic ? (
                <a className="btn red" target="_blank" rel="noopener"
                  href={whatsapp(phone, `Hello, I would like to order:\n${lines.map((l) => `${l.qty} × ${l.name}`).join("\n")}`)}>Order on WhatsApp</a>
              ) : (
                <Link className="btn red" href="/checkout" onClick={close}>Check out</Link>
              )}
              <small>{isStatic ? "Preview site: we take orders on WhatsApp." : "Cash on delivery. Delivery is added at checkout."}</small>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
