import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin-form";
import { ProductForm } from "@/components/product-form";
import { requireAdmin } from "@/lib/auth";
import { productById } from "@/lib/db";
import { deleteProduct } from "../../../actions";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "new" ? undefined : productById(Number(id));
  if (id !== "new" && !p) notFound();
  return (
    <>
      <div className="head"><h2>{p ? `Edit ${p.name}` : "Add product"}</h2></div>
      <ProductForm key={id} p={p} />
      {p && (
        <form action={deleteProduct} style={{ marginTop: 32 }}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton ask={`Delete ${p.name}? This cannot be undone.`}>Delete product</ConfirmButton>
        </form>
      )}
    </>
  );
}
