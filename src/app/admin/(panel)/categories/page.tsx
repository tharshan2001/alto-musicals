import { AdminForm, ConfirmButton } from "@/components/admin-form";
import { requireAdmin } from "@/lib/auth";
import { allProducts, categories, type Category } from "@/lib/db";
import { deleteCategory, saveCategory } from "../../actions";

function Fields({ c }: { c?: Category }) {
  return (
    <>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="row">
        <label>Name<input type="text" name="name" defaultValue={c?.name} required /></label>
        <label>Order<input type="number" name="sort" defaultValue={c?.sort ?? 10} /></label>
      </div>
    </>
  );
}

export default async function Categories() {
  await requireAdmin();
  const used = new Set(allProducts().map((p) => p.category_id));
  return (
    <>
      <div className="head"><h2>Categories</h2></div>
      {categories().map((c) => (
        <div key={c.id} style={{ borderBottom: "1px solid var(--hairline)", padding: "16px 0", maxWidth: 640 }}>
          <AdminForm action={saveCategory} label="Save" red={false}><Fields c={c} /></AdminForm>
          {!used.has(c.id) && (
            <form action={deleteCategory} style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton ask={`Delete the category ${c.name}?`}>Delete (no products in it)</ConfirmButton>
            </form>
          )}
        </div>
      ))}
      <div className="head"><h2>Add a category</h2></div>
      <AdminForm action={saveCategory} label="Add category" resetOnSave><Fields /></AdminForm>
    </>
  );
}
