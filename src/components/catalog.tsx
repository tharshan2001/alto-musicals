"use client";
import { useState } from "react";

/** Category tabs over cards rendered on the server: one screen's worth, the rest is on /shop. */
export function Catalog({ tabs, items, head }: {
  tabs: { id: number; name: string }[]; items: { id: number; category: number; card: React.ReactNode }[]; head: React.ReactNode;
}) {
  const [tab, setTab] = useState(0);
  return (
    <>
      <div className="section-head">
        {head}
        <div className="tabs" role="group" aria-label="Show category">
          {[{ id: 0, name: "All" }, ...tabs].map((t) => (
            <button key={t.id} className={t.id === tab ? "tab on" : "tab"} aria-pressed={t.id === tab} onClick={() => setTab(t.id)}>{t.name}</button>
          ))}
        </div>
      </div>
      <div className="products">
        {items.filter((i) => !tab || i.category === tab).slice(0, 4).map((i) => <div key={i.id} className="cell">{i.card}</div>)}
      </div>
    </>
  );
}
