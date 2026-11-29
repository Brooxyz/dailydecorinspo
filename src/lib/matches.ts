import roomsData from "@/data/rooms.json";
import productColors from "@/data/product-colors.json";
import type { Product } from "@/components/ProductCard";
import { withTag } from "@/lib/affiliate";

/** A product from one of our rooms, ready to show next to a calculator or the palette checker */
export type Match = {
  key: string;
  name: string;
  image: string;
  priceRange: string;
  rating?: number;
  url: string;
  roomSlug: string;
  roomTitle: string;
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
        priceRange: p.priceRange,
        rating: p.rating,
        url: withTag(p.amazonUrl)!,
        roomSlug: room.slug,
        roomTitle: room.title,
        lab: (productColors as Record<string, { lab: number[] }>)[key]?.lab as [number, number, number] | undefined,
      });
    }
  }
  return out;
}

function rugSize(name: string): Match["size"] {
  const rect = name.match(/(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/i);
  if (rect) {
    const a = Math.min(+rect[1], +rect[2]);
    const b = Math.max(+rect[1], +rect[2]);
    return { kind: a <= 3 && b >= 5 ? "runner" : "rect", a, b };
  }
  const round = name.match(/(\d+(?:\.\d+)?)\s*(?:ft|')/i);
  if (round && /round/i.test(name)) return { kind: "round", a: +round[1], b: +round[1] };
  return undefined;
}

/** Floor rugs and runners (not bath mats), with their size when the name gives it */
export function rugMatches(): Match[] {
  return all()
    .filter((m) => /\b(rug|runner)\b/i.test(m.name) && !/bath mat/i.test(m.name))
    .map((m) => ({ ...m, size: rugSize(m.name) }));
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
