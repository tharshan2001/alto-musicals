import { AdminForm } from "@/components/admin-form";
import { requireAdmin } from "@/lib/auth";
import { sections } from "@/lib/content-fields";
import { content } from "@/lib/db";
import { media } from "@/lib/format";
import { saveContent } from "../../actions";

export default async function Content() {
  await requireAdmin();
  const c = content();
  return (
    <>
      <div className="head"><h2>Website content</h2></div>
      <AdminForm action={saveContent} label="Save content">
        {sections.map((s) => (
          <fieldset key={s.title} className="form" style={{ border: 0 }}>
            <h3>{s.title}</h3>
            {s.fields.map((f) => (
              <label key={f.key}>
                {f.label}
                {f.type === "image" ? (
                  <>
                    {c[f.key] && <img className="thumb" src={media(c[f.key])} alt="" />}
                    <input type="file" name={f.key} accept="image/jpeg,image/png,image/webp" />
                  </>
                ) : f.type === "long" ? (
                  <textarea name={f.key} defaultValue={c[f.key]} />
                ) : (
                  <input type="text" name={f.key} defaultValue={c[f.key]} />
                )}
              </label>
            ))}
          </fieldset>
        ))}
      </AdminForm>
    </>
  );
}
