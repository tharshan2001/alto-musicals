import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { allProducts } from "@/lib/db";
import { media, price } from "@/lib/format";

export default async function Products() {
  await requireAdmin();
  const list = allProducts();
  return (
    <>
      <div className="head"><h2>Products ({list.length})</h2><Link className="btn red" href="/admin/products/new">Add product</Link></div>
      <div className="table">
        <table>
          <thead><tr><th>Picture</th><th>Name</th><th className="hide-sm">Category</th><th>Price</th><th className="hide-sm">Status</th><th /></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td>{p.image && <img className="thumb" src={media(p.image)} alt="" />}</td>
                <td>{p.name}</td>
                <td className="hide-sm">{p.category}</td>
                <td>{price(p.price)}</td>
                <td className="hide-sm">{p.published ? (p.featured ? "On site, on home" : "On site") : "Hidden"}</td>
                <td><Link className="btn" href={`/admin/products/${p.id}`}>Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
