import { ConfirmButton } from "@/components/admin-form";
import { requireAdmin } from "@/lib/auth";
import { enquiries } from "@/lib/db";
import { tel } from "@/lib/format";
import { updateEnquiry } from "../../actions";

export default async function Enquiries() {
  await requireAdmin();
  const list = enquiries();
  return (
    <>
      <div className="head"><h2>Enquiries ({list.filter((e) => !e.done).length} open)</h2></div>
      {!list.length && <p className="empty">No callback requests yet.</p>}
      {list.map((e) => (
        <article key={e.id} className="order">
          <div>
            <b>{e.topic}{e.done ? " · Done" : ""}</b> <small>{new Date(e.created + "Z").toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</small>
            <p>{e.name} · <a href={tel(e.phone)}>{e.phone}</a></p>
            {e.notes && <p style={{ whiteSpace: "pre-line" }}>{e.notes}</p>}
          </div>
          <form action={updateEnquiry} className="actions">
            <input type="hidden" name="id" value={e.id} />
            <button className="btn">{e.done ? "Reopen" : "Mark done"}</button>
            <ConfirmButton ask={`Delete the request from ${e.name}?`} name="do" value="delete">Delete</ConfirmButton>
          </form>
        </article>
      ))}
    </>
  );
}
