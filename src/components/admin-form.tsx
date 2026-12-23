"use client";
import { startTransition, useActionState, useEffect, useRef } from "react";
import type { State } from "@/app/admin/actions";

/** A form that shows the action's error or "Saved", and keeps what was typed when saving fails. */
export function AdminForm({ action, label, red = true, resetOnSave = false, children }: {
  action: (s: State, f: FormData) => Promise<State>; label: string; red?: boolean; resetOnSave?: boolean; children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    // Clear chosen files so the next save does not upload them again.
    if (state.saved && resetOnSave) ref.current?.reset(); // an "add" form must not add the same thing twice
    if (state.saved) ref.current?.querySelectorAll<HTMLInputElement>("input[type=file]").forEach((i) => (i.value = ""));
  }, [state, resetOnSave]);
  return (
    <form ref={ref} className="form" method="post" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      {children}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.saved && !pending && <p className="saved" role="status">Saved</p>}
      <div><button className={red ? "btn red" : "btn"} disabled={pending}>{pending ? "Saving…" : label}</button></div>
    </form>
  );
}

export function ConfirmButton({ ask, children, ...rest }: { ask: string; children: React.ReactNode; name?: string; value?: string }) {
  return <button {...rest} className="btn" onClick={(e) => { if (!confirm(ask)) e.preventDefault(); }}>{children}</button>;
}
