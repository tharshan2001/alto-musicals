"use client";
import { startTransition, useActionState } from "react";
import { requestCallback, type CallbackState } from "@/app/(site)/visit/actions";

export function CallbackForm({ topics, topic }: { topics: string[]; topic?: string }) {
  const [state, run, pending] = useActionState<CallbackState, FormData>(requestCallback, {});
  return (
    <form className="callback form" id="callback" method="post" onSubmit={(e) => {
      e.preventDefault(); // keeps what was typed when there is an error
      const data = new FormData(e.currentTarget);
      startTransition(() => run(data));
    }}>
      <div>
        <h3>Request a callback</h3>
        <p>Ask about stock or book a service.</p>
      </div>
      {state.sent !== undefined ? (
        <p className="saved" role="status">Thank you, {state.sent}. We have your request and will call you.</p>
      ) : (
        <>
          <div className="row">
            <label>Your name<input type="text" name="name" autoComplete="name" required maxLength={80} /></label>
            <label>Phone or WhatsApp<input type="tel" name="phone" autoComplete="tel" placeholder="07X XXX XXXX" required /></label>
          </div>
          <label>Topic
            <select name="topic" key={topic} defaultValue={topic}>
              <option>Stock enquiry</option>
              {topics.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Notes (optional)<textarea name="notes" maxLength={1000} placeholder="The model you want, or what needs fixing" /></label>
          <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <div><button className="btn red" disabled={pending}>{pending ? "Sending…" : "Request callback"}</button></div>
        </>
      )}
    </form>
  );
}
