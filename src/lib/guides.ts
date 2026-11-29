export type Guide = { slug: string; title: string; summary: string; updated: string };

// Evergreen how-to guides. Each one links to the rooms that use what it explains.
export const GUIDES: Guide[] = [
  {
    slug: "rug-size",
    title: "What Size Rug Do I Need? Rug Size Guide + Calculator",
    summary:
      "Living room, bedroom, dining and hallway rug sizes, with the measurements designers use and a calculator for your room.",
    updated: "2026-11-29",
  },
  {
    slug: "curtain-size",
    title: "How to Hang Curtains: Rod Height, Width & Panel Length Calculator",
    summary:
      "Where to put the rod, how wide it should be, which panel length to buy and how many panels you need for a full look.",
    updated: "2026-11-29",
  },
  {
    slug: "hang-art",
    title: "How High to Hang Art: Nail Height Calculator + Gallery Wall Spacing",
    summary:
      "Eye-level height, art above a sofa or bed, how big the art should be and how far apart to space a gallery wall.",
    updated: "2026-11-29",
  },
  {
    slug: "color-palette",
    title: "How to Choose a Room Color Palette: What the Research Says + Palette Checker",
    summary:
      "Why some palettes look calm and finished: related hues, light-to-dark contrast, muted color and 60-30-10, measured on every one of our rooms.",
    updated: "2026-11-29",
  },
  {
    slug: "lighting",
    title: "Light Fixture Size & Height Guide: Chandeliers, Pendants & Bulb Colors",
    summary:
      "How big a chandelier or pendant should be, how high to hang it, how many island pendants, and which bulb color for each room.",
    updated: "2026-11-29",
  },
];
