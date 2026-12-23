import { whatsapp } from "@/lib/format";
import { isStatic } from "@/lib/static";
import Link from "next/link";
import { services } from "@/lib/services";

const Wrench = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.9-.7-.7-2.9 3.2-2Z" />
  </svg>
);

/** "Book" picks the topic in the callback form further down. */
const ask = (topic: string) => ({ pathname: "/", query: { topic }, hash: "callback" });

export function Workshop({ c }: { c: Record<string, string> }) {
  if (!c.workshop_title) return null;
  return (
    <section className="band white" id="workshop">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">{c.workshop_label}</p>
            <h2>{c.workshop_title}</h2>
            <p>{c.workshop_text}</p>
          </div>
        </div>
        <div className="tiers">
          {services(c).map((s) => (
            <article key={s.name} className="tier">
              <span className="icon"><Wrench /></span>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <div className="tier-foot">
                {s.price && <b>{s.price}</b>}
                {isStatic
                  ? <a className="btn" target="_blank" rel="noopener" href={whatsapp(c.whatsapp, `Hello, I would like to book ${s.name}.`)}>{c.workshop_button}</a>
                  : <Link className="btn" href={ask(s.name)} aria-label={`${c.workshop_button}: ${s.name}`}>{c.workshop_button}</Link>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
