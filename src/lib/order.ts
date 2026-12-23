export const districts = ["Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha", "Hambantota", "Jaffna",
  "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu",
  "Nuwara Eliya", "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya"];

export const statuses = ["New", "Confirmed", "Sent", "Delivered", "Cancelled"];

export type Fees = { jaffna: string; other: string };

/** null means the shop has not set a fee. */
export function deliveryFee(district: string, fees: Fees) {
  const v = (district === "Jaffna" ? fees.jaffna : fees.other)?.trim();
  return v && /^\d+$/.test(v) ? Number(v) : null;
}
