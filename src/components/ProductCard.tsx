import { SaveButton } from "@/components/SaveButton";
import { priceLabel, priceTier } from "@/lib/price";
import { backupUrl as backupLink, cartUrl } from "@/lib/affiliate";
import { RUG_GRIP, rugGripUrl, wantsRugGrip } from "@/lib/addons";
import { ProductImg } from "@/components/RoomImg";

export type Product = {
  number: number;
  name: string;
  /** Short, human display name for cards (2-6 words); `name` stays the full exact listing title */
  shortName?: string;
  description: string;
  /** Short buying facts (pack count, size, how it mounts), written by tools/product_facts.py from the listing */
  facts?: string[];
  image: string;
  priceRange: string;
  rating?: number;
  amazonUrl?: string;
  /** Set for amzn.to short links, whose URL hides the ASIN (used by the add-all-to-cart button) */
  asin?: string;
  // "etsy" marks a handmade piece from our own Etsy shop (BestMarble)
  store?: "amazon" | "etsy";
  shopUrl?: string;
  /** Position of the product in the room hero image, in % of width/height */
  hotspot?: { x: number; y: number };
  /** false when the listing is out of stock: the card points to `backup` instead (default: in stock) */
  inStock?: boolean;
  /** A similar in-stock pick or a cheaper swap, shown as a second link */
  backup?: ProductBackup;
  /** Amazon's own image URL once the Creators API is connected; our packshot stays the fallback */
  apiImageUrl?: string;
};

export type ProductBackup = { name: string; asin: string; note?: string };

const backupUrl = (b: ProductBackup) => backupLink(b.asin);

/** `starter`: marks the room's first piece with a small "Start here" pill (set from room-notes.json `starter`) */
/** `gripTag`: tracking ID for the rug-gripper badge (gift pages pass the guide tag; default is the site tag) */
/** `hideNumber`: lists with no numbered room photo (rotating picks, quiz results) leave the 1/2/3/4 badge out */
/** `stack`: tile on top also on phones, for the 2-column phone grids (finds, gifts, fresh picks, saved). Default: on
 *  phones (< 640px) the piece is a row, tile left and text + buttons right, so 3-4 pieces with their written size fit one
 *  screen of a room page (2026-12-20, reports-private/iyilestirme-listesi-2026-12-20.md item 1). */
export function ProductCard({ product, starter = false, gripTag, hideNumber = false, stack = false }: { product: Product; starter?: boolean; gripTag?: string; hideNumber?: boolean; stack?: boolean }) {
  const isEtsy = product.store === "etsy";
  const soldOut = !isEtsy && product.inStock === false;
  const backup = isEtsy ? undefined : product.backup;
  const href = isEtsy ? product.shopUrl : soldOut && backup ? backupUrl(backup) : product.amazonUrl;
  const asin = product.asin || product.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1];
  // One-tap Amazon cart for a single in-stock item (Amazon keeps cart items attributed for 90 days)
  const oneTapCart = !isEtsy && !soldOut && asin ? cartUrl([asin]) : undefined;
  const rel = isEtsy ? "noopener noreferrer" : "noopener noreferrer nofollow sponsored";
  // Rugs, runners and floor mats: a small corner suggestion for rug grippers (keeps corners flat)
  const gripTip = !isEtsy && asin !== RUG_GRIP.asin && wantsRugGrip(product.name);
  // phone-only classes for the row layout (empty when `stack`)
  const row = (c: string) => (stack ? "" : c);
  return (
    <div
      id={`product-${product.number}`}
      data-asin={asin}
      data-tier={isEtsy ? "etsy" : priceTier(product.priceRange)}
      className={`group flex flex-col h-full scroll-mt-24 ${row("max-sm:flex-row max-sm:gap-4")}`}
    >
      {/* Product photo well: packshots are pure white, the well stays light in dark mode too */}
      <div className={`relative overflow-hidden aspect-square bg-well ${row("max-sm:w-[40%] max-sm:shrink-0 max-sm:self-start")}`}>
        {/* The whole photo opens the listing (the Save heart sits on top, outside the link) */}
        <a href={href} target="_blank" rel={rel} className="block w-full h-full" tabIndex={-1} aria-hidden="true">
          <ProductImg
            src={product.apiImageUrl || product.image}
            sizes="(min-width: 1024px) 280px, 45vw"
            alt=""
            decoding="async"
            className={`w-full h-full object-contain p-[9%] mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300`}
            loading="lazy"
          />
        </a>
        <div className={`absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1.5 pointer-events-none`}>
          {!hideNumber && (
            <span className="piece-no w-7 h-7 text-sm">
              {product.number}
            </span>
          )}
          {starter && <span className={`${row("max-sm:hidden")} rounded-btn bg-white px-2 py-0.5 text-xs font-semibold text-[#1c1c1a]`}>Start here</span>}
        </div>
        {gripTip && (
          <a
            href={rugGripUrl(gripTag)}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            data-cta="rug_grip_badge"
            title="Rug grippers keep the corners flat (Amazon)"
            className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 flex items-center gap-1.5 rounded-btn bg-white pl-1 pr-2 py-1 text-xs font-semibold text-[#1c1c1a] hover:underline underline-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RUG_GRIP.image} alt="" width={20} height={20} className="w-5 h-5 bg-white object-contain" />
            <span className="max-sm:hidden">Add rug grippers?</span><span className="sm:hidden">+ Grippers</span>
          </a>
        )}
        {isEtsy ? (
          <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 rounded-btn px-2 py-0.5 bg-white text-xs font-semibold text-[#1c1c1a]">
            Handmade
          </span>
        ) : null}
        {/* Saved by packshot path: unique per product, the same on room and roundup pages */}
        <SaveButton kind="products" id={product.image} label={product.name} className="absolute top-1 right-1 sm:top-2 sm:right-2" plain />
      </div>

      <div className={`pt-3 flex flex-col flex-1 justify-between gap-3 ${row("max-sm:pt-0 max-sm:min-w-0")}`}>
        <div>
          {starter && !stack && <p className="sm:hidden text-xs font-semibold text-ink-2 mb-0.5">Start here</p>}
          <h3 className={"font-semibold text-ink text-[0.95rem] sm:text-base leading-snug"} title={product.name}>
            <a href={href} target="_blank" rel={rel} className="hover:underline underline-offset-2">
              {product.shortName ?? product.name}
            </a>
          </h3>
          {product.shortName && product.shortName !== product.name && (
            <p className={"text-xs text-muted mt-1 line-clamp-1 max-sm:hidden"} title={product.name}>{product.name}</p>
          )}
          {/* Size and pack count ahead of the prose: what shoppers check first for home decor (2026-12-22) */}
          {product.facts && (
            <p className={"text-sm text-ink mt-1 leading-snug"}>{product.facts.join(", ")}</p>
          )}
          <p className={`text-sm text-muted mt-1 line-clamp-2 leading-snug`}>{product.description}</p>
          {isEtsy && <p className="text-xs text-ink-2 mt-2 italic">From our own handmade Etsy shop</p>}
        </div>

        <div className="grid grid-cols-[1fr_auto] items-center gap-2">
          {/* phones: price level and "+ Cart" share a line, so the main button keeps its full width */}
          <p className={`text-[0.8125rem] sm:text-sm text-ink-2 leading-tight ${oneTapCart ? "sm:col-span-2" : "col-span-2"}`}>{priceLabel(product)}</p>
            <a
              href={href}
              target="_blank"
              rel={rel}
              className={`row-start-2 ${oneTapCart ? "max-sm:col-span-2" : "col-span-2"} grid place-items-center min-h-11 text-center px-2 rounded-btn bg-accent text-accent-ink font-semibold text-[0.8125rem] sm:text-sm leading-tight hover:bg-accent-hover transition-colors`}
            >
              {isEtsy ? "Shop on Etsy" : soldOut && backup ? "See a similar pick" : "Check price on Amazon"}
            </a>
            {oneTapCart && (
              <a
                href={oneTapCart}
                target="_blank"
                rel={rel}
                data-cta="single_item_cart"
                aria-label={`Add ${product.name} to your Amazon cart`}
                title="Add to your Amazon cart"
                className="col-start-2 max-sm:row-start-1 sm:row-start-2 grid place-items-center min-h-10 sm:min-h-11 px-3 rounded-btn border border-accent text-accent font-semibold text-[0.8125rem] sm:text-sm hover:bg-accent hover:text-accent-ink transition-colors"
              >
                + Cart
              </a>
            )}
        </div>
        {soldOut && backup && (
          <p className="text-xs text-ink-2">
            This one is out of stock right now. Similar pick: {backup.name}
            {backup.note ? ` (${backup.note})` : ""}.
          </p>
        )}
        {!soldOut && backup && (
          <a
            href={backupUrl(backup)}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className="text-xs text-ink-2 underline underline-offset-2 hover:text-ink"
          >
            Looking for a budget swap? Try {backup.name}
          </a>
        )}
      </div>
    </div>
  );
}
