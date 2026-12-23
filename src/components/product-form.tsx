import { saveProduct } from "@/app/admin/actions";
import { categories, type Product } from "@/lib/db";
import { media } from "@/lib/format";
import { AdminForm } from "./admin-form";

export function ProductForm({ p }: { p?: Product }) {
  return (
    <AdminForm action={saveProduct} label={p ? "Save changes" : "Add product"}>
      {p && <input type="hidden" name="id" value={p.id} />}
      <label>Name<input type="text" name="name" defaultValue={p?.name} required maxLength={120} /></label>
      <div className="row">
        <label>Brand<input type="text" name="brand" defaultValue={p?.brand} /></label>
        <label>Category
          <select name="category_id" defaultValue={p?.category_id}>
            {categories().map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label>Price in Rs. (empty shows “Ask for price”)<input type="number" name="price" min={0} step={1} defaultValue={p?.price ?? ""} /></label>
        <label>Order (lower shows first)<input type="number" name="sort" step={1} defaultValue={p?.sort ?? 0} /></label>
      </div>
      <div className="row">
        <label>Short feature line on the card<input type="text" name="tag" defaultValue={p?.tag} maxLength={60} placeholder="e.g. Solid spruce top" /></label>
        <label>Stock label
          <select name="stock" defaultValue={p?.stock ?? ""}>
            <option value="">No label</option><option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock (cannot be ordered)</option>
          </select>
        </label>
      </div>
      <label>Description<textarea name="description" defaultValue={p?.description} /></label>
      {p?.image && <img className="thumb" src={media(p.image)} alt="Current picture" />}
      <label>Picture (JPG, PNG or WebP, up to 5 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp" /></label>
      <label className="check"><input type="checkbox" name="published" defaultChecked={p ? !!p.published : true} />Show on the site</label>
      <label className="check"><input type="checkbox" name="featured" defaultChecked={!!p?.featured} />Show on the home page</label>
    </AdminForm>
  );
}
