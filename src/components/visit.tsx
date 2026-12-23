import { directions, tel, whatsapp } from "@/lib/format";
import { services } from "@/lib/services";
import { isStatic } from "@/lib/static";
import { CallbackForm } from "./callback-form";

export function Visit({ c, topic, as: Heading = "h2" }: { c: Record<string, string>; topic?: string; as?: "h1" | "h2" }) {
  return (
    <section className="band" id="visit">
      <div className="wrap">
        <div className="place">
          <div>
            <p className="eyebrow">Visit us</p>
            <Heading>{c.about_title}</Heading>
            <p className="place-intro">{c.about_text}</p>
            <dl className="details">
              <div><dt>Address</dt><dd>{c.address}</dd></div>
              <div>
                <dt>Contact</dt>
                <dd><a href={tel(c.phone)}>{c.phone}</a></dd>
                <dd><a href={`mailto:${c.email}`}>{c.email}</a></dd>
              </div>
              {c.hours && <div><dt>Opening hours</dt><dd className="hours">{c.hours}</dd></div>}
            </dl>
            <div className="actions">
              <a className="btn red" target="_blank" rel="noopener" href={directions(c.address)}>Get directions</a>
              <a className="btn" target="_blank" rel="noopener" href={whatsapp(c.whatsapp, "Hello Alto Musicals")}>WhatsApp us</a>
            </div>
          </div>
          <iframe className="map" title={`Map showing ${c.address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent("Alto Musicals, " + c.address)}&z=17&output=embed`} />
        </div>

        {!isStatic && <CallbackForm topics={services(c).map((s) => s.name)} topic={topic} />}
      </div>
    </section>
  );
}
