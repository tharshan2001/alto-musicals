export type Field = { key: string; label: string; type?: "long" | "image" };

export const sections: { title: string; fields: Field[] }[] = [
  { title: "Home: top", fields: [
    { key: "hero_badge", label: "Small badge above the headline" }, { key: "hero_title", label: "Headline, black part" },
    { key: "hero_accent", label: "Headline, red part" }, { key: "hero_text", label: "Line under the headline", type: "long" },
    { key: "hero_button", label: "Button text" }, ...[1, 2, 3].map((n) => ({ key: `hero${n}_image`, label: n === 1 ? "Large photo" : `Small photo ${n - 1}`, type: "image" as const })),
  ] },
  { title: "Home: three figures (an empty figure hides it)", fields: [1, 2, 3].flatMap((n) => [
    { key: `stat${n}_value`, label: `Figure ${n}` }, { key: `stat${n}_label`, label: `Figure ${n} caption` },
  ]) },
  { title: "Home: instruments", fields: [
    { key: "catalog_title", label: "Heading" }, { key: "catalog_text", label: "Text", type: "long" },
  ] },
  { title: "Workshop and services (empty heading hides the section; 4 and 5 can be rentals or lessons)", fields: [
    { key: "workshop_label", label: "Small label" }, { key: "workshop_title", label: "Heading" },
    { key: "workshop_text", label: "Text", type: "long" }, { key: "workshop_button", label: "Button text" },
    ...[1, 2, 3, 4, 5].flatMap((n) => [
      { key: `tier${n}_name`, label: `Service ${n} name (empty hides it)` },
      { key: `tier${n}_text`, label: `Service ${n} description`, type: "long" as const },
      { key: `tier${n}_price`, label: `Service ${n} price` },
    ]),
  ] },
  { title: "Visit", fields: [
    { key: "about_title", label: "Heading" }, { key: "about_text", label: "Text", type: "long" },
    { key: "hours", label: "Opening hours, one line each, e.g. Mon – Sat: 9.00 – 6.00 (empty hides them)", type: "long" },
  ] },
  { title: "Delivery fees in rupees (empty: confirmed by phone)", fields: [
    { key: "delivery_jaffna", label: "Jaffna district" }, { key: "delivery_other", label: "Other districts" },
  ] },
  { title: "Contact details", fields: [
    { key: "address", label: "Address" }, { key: "phone", label: "Phone" },
    { key: "whatsapp", label: "WhatsApp number (with country code)" }, { key: "email", label: "Email" },
  ] },
];
