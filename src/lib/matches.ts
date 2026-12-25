import { roomsData } from "@/lib/catalog";
import planner from "@/data/planner-products.json";
import productColors from "@/data/product-colors.json";
import type { Product } from "@/components/ProductCard";
import { rugSize } from "@/lib/rugSize";
import { TOOL_TAG, withTag } from "@/lib/affiliate";
import type { Tier } from "@/lib/price";

/** A product from one of our rooms, ready to show next to a calculator or the palette checker */
export type Match = {
  key: string;
  name: string;
  image: string;
  tier?: Tier;
  url: string;
  /** empty for a piece of the room planner, which stands in no styled room */
  roomSlug?: string;
  roomTitle?: string;
  /** parsed from the product name: rug size in feet, or curtain length in inches */
  size?: { kind: "rect" | "round" | "runner"; a: number; b: number } | { kind: "length"; a: number; b: number };
  lab?: [number, number, number];
};

function all(): Match[] {
  const out: Match[] = [];
  for (const room of roomsData.rooms) {
    for (const p of room.products as Product[]) {
      if (p.store === "etsy" || !p.amazonUrl) continue;
      const key = `${room.slug}#${p.number}`;
      out.push({
        key,
        name: p.name,
        image: p.image,
        tier: p.tier,
        url: withTag(p.amazonUrl)!,
        roomSlug: room.slug,
        roomTitle: room.title,
        lab: (productColors as Record<string, { lab: number[] }>)[key]?.lab as [number, number, number] | undefined,
      });
    }
  }
  return out;
}

/** Floor rugs and runners (not bath mats) of our rooms, then the rugs of the room planner, so the common sizes have a match */
export function rugMatches(): Match[] {
  const inRooms = new Set(all().map((m) => m.url.match(/\/dp\/(\w{10})/)?.[1]));
  return all()
    .filter((m) => /\b(rug|runner)\b/i.test(m.name) && !/bath mat/i.test(m.name))
    .map((m): Match => ({ ...m, size: rugSize(m.name) }))
    .concat(planner.filter((p) => p.kind === "rug" && !inRooms.has(p.asin)).map((p) => ({ key: p.asin, name: `${p.name}, ${p.facts}`, image: p.image, url: `https://www.amazon.com/dp/${p.asin}?tag=${TOOL_TAG}`, size: rugSize(`${p.facts} ${p.name}`) })));
}

/** Curtain panels, with the panel length when the name gives it */
export function curtainMatches(): Match[] {
  return all()
    .filter((m) => /curtain/i.test(m.name) && !/rod/i.test(m.name))
    .map((m) => {
      const len = m.name.match(/(\d{2,3})\s*(?:"|in\b|inch)/i);
      return { ...m, size: len ? { kind: "length" as const, a: +len[1], b: +len[1] } : undefined };
    });
}

export function artMatches(): Match[] {
  return all().filter((m) => /(wall art|framed .*art|canvas|wall mirror|bathroom mirror|arched black mirror)/i.test(m.name));
}

export function lightMatches(): Match[] {
  return all().filter((m) => /(lamp|pendant|sconce|string lights|lantern)/i.test(m.name) && !/duvet|vanity mirror/i.test(m.name));
}

/** Everything with a measured color, for the palette checker */
export function colorMatches(): Match[] {
  return all().filter((m) => m.lab);
}
