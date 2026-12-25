import { SITE_URL } from "@/lib/site";

/** Address of Pinterest's own "save this picture" window (it saves nothing until the visitor presses Save there) */
export const pinSaveUrl = (pageUrl: string, imageUrl: string, description: string) =>
  "https://pinterest.com/pin/create/button/?url=" +
  encodeURIComponent(`${pageUrl}?utm_source=pinterest&utm_medium=save_button`) +
  "&media=" +
  encodeURIComponent(imageUrl) +
  "&description=" +
  encodeURIComponent(description);

/** One room, saved the same way from its own page and from the home photo */
export const roomPin = (room: { slug: string; title: string; roomImage: string }) => ({
  pageUrl: `${SITE_URL}/room/${room.slug}/`,
  imageUrl: `${SITE_URL}${room.roomImage}`,
  title: `${room.title}: shop every piece on Amazon #ad As an Amazon Associate, I earn from qualifying purchases.`,
});
