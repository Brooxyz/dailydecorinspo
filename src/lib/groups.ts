// Broad room groups (home page tabs, related rooms, quiz). A category missing here lands in "more".
export const ROOM_GROUPS = [
  { id: "bedrooms", label: "Bedrooms", cats: ["bedroom", "dorm-room"] },
  { id: "living", label: "Living & Reading", cats: ["living-room", "reading-nook", "entryway"] },
  { id: "kitchen", label: "Kitchen & Dining", cats: ["kitchen", "dining-nook", "coffee-bar", "home-bar"] },
  { id: "bath", label: "Bath & Laundry", cats: ["bathroom", "vanity", "laundry-room"] },
  { id: "work", label: "Work & Fitness", cats: ["desktop-setup", "home-gym"] },
  { id: "kids", label: "Kids & Nursery", cats: ["kids-room", "nursery"] },
];

export const groupOf = (cat: string) => ROOM_GROUPS.find((g) => g.cats.includes(cat))?.id ?? "more";

/** Christmas / New Year rooms: only relevant in season, so other rooms rank them lower */
export const isSeasonal = (r: { title: string; subtitle?: string; tags?: string[] }) =>
  /christmas|holiday|festive|new year/i.test(`${r.title} ${r.subtitle ?? ""} ${(r.tags ?? []).join(" ")}`);
