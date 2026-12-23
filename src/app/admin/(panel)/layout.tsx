import Link from "next/link";
import { Brand } from "@/components/brand";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="wrap head" style={{ marginTop: 16 }}>
        <Brand />
        <div className="actions">
          <Link className="chip" href="/admin/orders">Orders</Link>
          <Link className="chip" href="/admin/enquiries">Enquiries</Link>
          <Link className="chip" href="/admin">Products</Link>
          <Link className="chip" href="/admin/categories">Categories</Link>
          <Link className="chip" href="/admin/content">Website content</Link>
          <a className="btn ghost" href="/" target="_blank">View site</a>
          <form action={logout}><button className="btn">Sign out</button></form>
        </div>
      </header>
      <main className="wrap" style={{ paddingBottom: 64 }}>{children}</main>
    </>
  );
}
