import { SITE_TAG } from "@/lib/affiliate";

// Small add-on suggested next to matching products. Gorilla Grip rug grippers: Creator Connections campaign
// (+20% bonus, accepted 2026-12-01, ends 2027-04-01).
export const RUG_GRIP = {
  asin: "B0815BLNX1",
  image: "/images/products/extras/rug-grippers.jpg",
  url: `https://www.amazon.com/dp/B0815BLNX1?tag=${SITE_TAG}`,
};
/** Same link with another tracking ID (gift pages use the guide tag) */
export const rugGripUrl = (tag: string = SITE_TAG) => `https://www.amazon.com/dp/${RUG_GRIP.asin}?tag=${tag}`;

/** Area rugs, runners and floor mats where corner grippers help: not bath, desk or yoga mats, and not a piece whose own
 *  listing already says it has a non-slip back. */
export function wantsRugGrip({ name, description = "", facts = [] }: { name: string; description?: string; facts?: string[] }): boolean {
  if (/\b(non|anti)[- ]?(slip|skid)|rubber[- ]?(back|base|bottom)|slip[- ]resistant|grip(py|s| )? ?(back|bottom)/i.test(`${name} ${description} ${facts.join(" ")}`)) return false;
  return /\b(rug|rugs|runner|mat)\b/i.test(name) && !/\b(bath|shower|yoga|desk|mouse|place|table|dish|drying|bed)\s?mat/i.test(name) && !/\brug (pad|gripper)s?\b/i.test(name);
}
