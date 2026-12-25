import roomsData from "@/data/rooms.json";

import { RoomImg, BLANK_IMG, PHONE } from "@/components/RoomImg";
import { categoryLabel } from "@/lib/categories";
import { SaveButton } from "@/components/SaveButton";
import { lookShort } from "@/lib/price";
import { productWebpSrcSet } from "@/lib/roomImage";

type Room = (typeof roomsData.rooms)[number];

/** A room photo standing on its shelf: the photo stays clean, three pieces from it sit in the grey strip below, and the
 *  title is plain text on the page (never over the photo). Two columns on phones. */
export function RoomCard({ room, isNew = false, className = "", phoneBlank = false, dataCard = false }: { room: Room; isNew?: boolean; className?: string; phoneBlank?: boolean; dataCard?: boolean }) {
  return (
    // The heart sits beside the link, not inside it (a button inside a link is invalid HTML)
    <div className={`relative ${className}`} data-room-card={dataCard ? "" : undefined}>
      <a href={`/room/${room.slug}/`} className="group block">
        <div className="relative overflow-hidden aspect-[3/4] bg-surface-2">
          <RoomImg
            src={room.roomImage}
            sizes="(min-width: 1536px) 340px, (min-width: 1024px) 360px, 50vw"
            phoneBlank={phoneBlank}
            alt={room.title}
            width={1000}
            height={1500}
            className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500"
            loading="lazy"
          />
          {isNew && (
            <span className="absolute top-3 left-3 rounded-btn bg-white px-2 py-0.5 text-xs font-semibold text-[#1c1c1a]">New</span>
          )}
        </div>
        <div className="grid grid-cols-3 bg-well">
          {room.products.slice(0, 3).map((product) => (
            <span key={product.number} className="block aspect-square p-2 sm:p-3.5">
              <picture className="contents">
                {phoneBlank && <source media={PHONE} srcSet={BLANK_IMG} />}
                {phoneBlank && <source srcSet={product.image} />}
                {!phoneBlank && productWebpSrcSet(product.image) && <source type="image/webp" srcSet={productWebpSrcSet(product.image)} sizes="110px" />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={phoneBlank ? BLANK_IMG : product.image} alt="" loading="lazy" width={64} height={64} className="w-full h-full object-contain mix-blend-multiply" />
              </picture>
            </span>
          ))}
        </div>
        <h3 className="mt-3 font-display text-[1.05rem] sm:text-xl leading-snug text-ink group-hover:underline underline-offset-4 decoration-1">
          {room.title}
        </h3>
        <p className="mt-1 text-sm text-ink-2 leading-snug line-clamp-2 max-sm:hidden">{room.subtitle}</p>
        <p className="mt-1 sm:mt-2 flex flex-wrap justify-between gap-x-3 text-sm text-muted">
          <span>{categoryLabel(room.category)}, {lookShort(room.products)}</span>
          <span className="max-sm:hidden font-semibold text-ink underline underline-offset-4 decoration-line-strong group-hover:decoration-ink">Shop the room</span>
        </p>
      </a>
      <SaveButton kind="rooms" id={room.slug} label={room.title} className="absolute top-2 right-2 sm:top-3 sm:right-3" />
    </div>
  );
}
