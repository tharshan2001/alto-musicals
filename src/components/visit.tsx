import { isStatic } from "@/lib/static";
import { directions, tel, whatsapp } from "@/lib/format";
import { services } from "@/lib/services";
import { CallbackForm } from "./callback-form";

export function Visit({ c, topic, as: Heading = "h2" }: { c: Record<string, string>; topic?: string; as?: "h1" | "h2" }) {
  return (
    <section className="band" id="visit">
      <div className="wrap visit">
        <div>
          <p className="eyebrow">Visit us</p>
          <Heading>{c.about_title}</Heading>
          <p style={{ whiteSpace: "pre-line" }}>{c.about_text}</p>
          <dl className="info-card">
            <dt>Address</dt><dd>{c.address}</dd>
            {c.hours && <><dt>Opening hours</dt><dd style={{ whiteSpace: "pre-line" }}>{c.hours}</dd></>}
            <dt>Phone</dt><dd><a href={tel(c.phone)}>{c.phone}</a></dd>
            <dt>Email</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd>
          </dl>
          <div className="actions">
            <a className="btn" target="_blank" rel="noopener" href={directions(c.address)}>Get directions</a>
            <a className="btn" target="_blank" rel="noopener" href={whatsapp(c.whatsapp, "Hello Alto Musicals")}>WhatsApp us</a>
          </div>
        </div>
        {!isStatic && <CallbackForm topics={services(c).map((s) => s.name)} topic={topic} />}
        <iframe className="map" title={`Map showing ${c.address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${encodeURIComponent("Alto Musicals, " + c.address)}&z=17&output=embed`} />
      </div>
    </section>
  );
}
