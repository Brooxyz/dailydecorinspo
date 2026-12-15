import { SITE_TAG } from "@/lib/affiliate";

// Small add-on suggested next to matching products. Gorilla Grip rug grippers: Creator Connections campaign
// (+20% bonus, accepted 2026-12-01, ends 2027-04-01); checked in stock, 4.5 stars, 32k+ reviews.
export const RUG_GRIP = {
  asin: "B0815BLNX1",
  image: "/images/products/extras/rug-grippers.jpg",
  url: `https://www.amazon.com/dp/B0815BLNX1?tag=${SITE_TAG}`,
};
/** Same link with another tracking ID (gift pages use the guide tag) */
export const rugGripUrl = (tag: string = SITE_TAG) => `https://www.amazon.com/dp/${RUG_GRIP.asin}?tag=${tag}`;

/** Area rugs, runners and floor mats where corner grippers help (not bath mats, desk or yoga mats). */
export function wantsRugGrip(name: string): boolean {
  return /\b(rug|rugs|runner|mat)\b/i.test(name) && !/\b(bath|shower|yoga|desk|mouse|place|table|dish|drying|bed)\s?mat/i.test(name) && !/\brug (pad|gripper)s?\b/i.test(name);
}
