import { base, isStatic } from "./static";
export const price = (n: number | null) => (n == null ? "Ask for price" : `Rs. ${n.toLocaleString("en-LK")}`);
// Pages serves files by extension; browsers read the real image type from the bytes.
export const media = (id: number | string) => `${base}/media/${id}${isStatic ? ".webp" : ""}`;
export const whatsapp = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;
export const directions = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Alto Musicals, " + address)}`;
