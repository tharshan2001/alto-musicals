"use client";
import { useSyncExternalStore } from "react";

export type Line = { id: number; qty: number };
const KEY = "alto_cart";
const listeners = new Set<() => void>();

const read = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } };

function parse(raw: string): Line[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((l) => Number.isInteger(l?.id) && Number.isInteger(l?.qty) && l.qty > 0) : [];
  } catch { return []; }
}

export function setCart(lines: Line[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((f) => f());
}

export function setQty(id: number, qty: number) {
  const lines = parse(read());
  const next = Math.min(qty, 10);
  if (next < 1) return setCart(lines.filter((l) => l.id !== id));
  setCart(lines.some((l) => l.id === id) ? lines.map((l) => (l.id === id ? { id, qty: next } : l)) : [...lines, { id, qty: next }]);
}

export const qtyOf = (id: number) => parse(read()).find((l) => l.id === id)?.qty ?? 0;

/** null until the browser's cart has been read, so pages can avoid flashing "empty". */
export function useCart() {
  const raw = useSyncExternalStore(
    (f) => {
      listeners.add(f);
      window.addEventListener("storage", f);
      return () => { listeners.delete(f); window.removeEventListener("storage", f); };
    },
    read,
    () => null,
  );
  return raw === null ? null : parse(raw);
}
