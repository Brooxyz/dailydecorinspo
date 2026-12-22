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
/** `stack`: keep the tall card on phones too (for 2-column phone grids such as /saved). Default: on phones (< 640px)
 *  the card is a compact row, photo left and text + buttons right, so 3-4 pieces fit one screen instead of 1.5
 *  (2026-12-20, reports-private/iyilestirme-listesi-2026-12-20.md item 1). From 640px up it is unchanged. */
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
  // phone-only classes for the compact row layout (empty when `stack`)
  const row = (c: string) => (stack ? "" : c);
  return (
    <div
      id={`product-${product.number}`}
      data-asin={asin}
      data-tier={isEtsy ? "etsy" : priceTier(product.priceRange)}
      className={`group bg-surface rounded-2xl overflow-hidden border border-line hover:border-muted transition-colors flex flex-col h-full scroll-mt-24 ${row("max-sm:flex-row")}`}
    >
      {/* Product photo well: packshots are pure white, the well stays light in dark mode too */}
      <div className={`relative overflow-hidden aspect-square bg-well ${row("max-sm:w-32 max-sm:shrink-0 max-sm:self-stretch max-sm:aspect-auto max-sm:min-h-32")}`}>
        {/* The whole photo opens the listing (the Save heart sits on top, outside the link) */}
        <a href={href} target="_blank" rel={rel} className="block w-full h-full" tabIndex={-1} aria-hidden="true">
          <ProductImg
            src={product.apiImageUrl || product.image}
            sizes="(min-width: 1024px) 280px, 45vw"
            alt=""
            decoding="async"
            className={`w-full h-full object-contain p-5 ${row("max-sm:p-2.5")} mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300`}
            loading="lazy"
          />
        </a>
        <div className={`absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none ${row("max-sm:top-1.5 max-sm:left-1.5 max-sm:flex-col max-sm:items-start max-sm:gap-1")}`}>
          {!hideNumber && (
            <span className={`w-8 h-8 rounded-full bg-[#14232b] flex items-center justify-center text-white text-sm font-semibold ${row("max-sm:w-6 max-sm:h-6 max-sm:text-xs")}`}>
              {product.number}
            </span>
          )}
          {starter && (
            <span className={`rounded-full bg-accent text-accent-ink px-2.5 py-1 text-xs font-semibold ${row("max-sm:px-2 max-sm:py-0.5")}`}>Start here</span>
          )}
        </div>
        {gripTip && (
          <a
            href={rugGripUrl(gripTag)}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            data-cta="rug_grip_badge"
            title="Rug grippers keep the corners flat (Amazon)"
            className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-white border border-black/10 pl-1 pr-2.5 py-1 text-xs font-semibold text-[#14232b] shadow-sm hover:bg-white transition-colors ${row("max-sm:top-auto max-sm:right-auto max-sm:bottom-1.5 max-sm:left-1.5 max-sm:pr-2")}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={RUG_GRIP.image} alt="" width={20} height={20} className="w-5 h-5 rounded-full bg-white object-contain" />
            {stack ? "Add rug grippers?" : <><span className="max-sm:hidden">Add rug grippers?</span><span className="sm:hidden">+ Grippers</span></>}
          </a>
        )}
        {isEtsy ? (
          <span className={`absolute top-3 right-3 rounded-full px-2.5 py-1 bg-white/90 text-xs font-semibold text-[#14232b] ${row("max-sm:top-auto max-sm:right-auto max-sm:bottom-1.5 max-sm:left-1.5 max-sm:px-2")}`}>
            Handmade
          </span>
        ) : null}
        {/* Saved by packshot path: unique per product, the same on room and roundup pages */}
        <SaveButton kind="products" id={product.image} label={product.name} className={`absolute bottom-3 right-3 ${row("max-sm:bottom-auto max-sm:top-1 max-sm:right-1")}`} />
      </div>

      <div className={`p-4 flex flex-col flex-1 justify-between gap-4 ${row("max-sm:p-3 max-sm:gap-2 max-sm:min-w-0")}`}>
        <div>
          <h3 className={`font-semibold text-ink text-base leading-snug ${row("max-sm:text-[15px]")}`} title={product.name}>
            <a href={href} target="_blank" rel={rel} className="hover:underline underline-offset-2">
              {product.shortName ?? product.name}
            </a>
          </h3>
          {product.shortName && product.shortName !== product.name && (
            <p className={`text-xs text-muted mt-1 line-clamp-1 ${row("max-sm:hidden")}`} title={product.name}>{product.name}</p>
          )}
          {/* Size and pack count ahead of the prose: what shoppers check first for home decor (2026-12-22) */}
          {product.facts && (
            <p className={`text-sm font-medium text-ink-2 mt-1.5 leading-snug ${row("max-sm:text-xs max-sm:mt-1")}`}>{product.facts.join(", ")}</p>
          )}
          <p className={`text-sm text-muted mt-1.5 line-clamp-2 leading-relaxed ${row("max-sm:text-xs max-sm:mt-1")}`}>{product.description}</p>
          {isEtsy && <p className="text-xs text-ink-2 mt-2 italic">From our own handmade Etsy shop</p>}
        </div>

        <div className={`space-y-2 ${row("max-sm:space-y-1.5")}`}>
          {/* compact phone card: "+ Cart" sits small on the label row so the Amazon button keeps one full line */}
          <div className="flex items-center justify-between gap-2">
            <span className={isEtsy ? "font-display text-xl font-medium text-ink" : "text-sm font-semibold text-ink-2"}>{priceLabel(product)}</span>
            {oneTapCart && !stack && (
              <a
                href={oneTapCart}
                target="_blank"
                rel={rel}
                data-cta="single_item_cart"
                aria-label={`Add ${product.name} to your Amazon cart`}
                title="Add to your Amazon cart"
                className="sm:hidden shrink-0 min-h-8 inline-flex items-center px-3 rounded-full border border-accent text-ink font-semibold text-xs hover:bg-surface-2 transition-colors"
              >
                + Cart
              </a>
            )}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={href}
              target="_blank"
              rel={rel}
              className={`flex-1 text-center py-2.5 px-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors ${row("max-sm:py-2 max-sm:px-2 max-sm:text-[13px]")}`}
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
                className={`shrink-0 py-2.5 px-3 rounded-full border border-accent text-ink font-semibold text-sm hover:bg-surface-2 transition-colors ${row("max-sm:hidden")}`}
              >
                + Cart
              </a>
            )}
          </div>
        </div>
        {soldOut && backup && (
          <p className="-mt-2 text-xs text-ink-2">
            This one is out of stock right now. Similar pick: {backup.name}
            {backup.note ? ` (${backup.note})` : ""}.
          </p>
        )}
        {!soldOut && backup && (
          <a
            href={backupUrl(backup)}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className="-mt-2 text-xs text-ink-2 underline underline-offset-2 hover:text-ink"
          >
            Looking for a budget swap? Try {backup.name}
          </a>
        )}
      </div>
    </div>
  );
}
