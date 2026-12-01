import { SaveButton } from "@/components/SaveButton";
import { priceLabel } from "@/lib/price";
import { SITE_TAG } from "@/lib/affiliate";

export type Product = {
  number: number;
  name: string;
  description: string;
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

const backupUrl = (b: ProductBackup) => `https://www.amazon.com/dp/${b.asin}?tag=${SITE_TAG}`;

export function ProductCard({ product }: { product: Product }) {
  const isEtsy = product.store === "etsy";
  const soldOut = !isEtsy && product.inStock === false;
  const backup = isEtsy ? undefined : product.backup;
  const href = isEtsy ? product.shopUrl : soldOut && backup ? backupUrl(backup) : product.amazonUrl;
  return (
    <div
      id={`product-${product.number}`}
      data-asin={product.asin || product.amazonUrl?.match(/\/dp\/([A-Z0-9]{10})/)?.[1]}
      className="group bg-surface rounded-2xl overflow-hidden border border-line hover:border-muted transition-colors flex flex-col h-full scroll-mt-24"
    >
      {/* Product photo well: packshots are pure white, the well stays light in dark mode too */}
      <div className="relative overflow-hidden aspect-square bg-well">
        <img
          src={product.apiImageUrl || product.image}
          alt={product.name}
          decoding="async"
          className="w-full h-full object-contain p-5 mix-blend-multiply group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#2b1d14] flex items-center justify-center text-white text-sm font-semibold">
          {product.number}
        </div>
        {isEtsy ? (
          <span className="absolute top-3 right-3 rounded-full px-2.5 py-1 bg-white/90 text-xs font-semibold text-[#2b1d14]">
            Handmade
          </span>
        ) : null}
        {/* Saved by packshot path: unique per product, the same on room and roundup pages */}
        <SaveButton kind="products" id={product.image} label={product.name} className="absolute bottom-3 right-3" />
      </div>

      <div className="p-4 flex flex-col flex-1 justify-between gap-4">
        <div>
          <h3 className="font-semibold text-ink text-base leading-snug">{product.name}</h3>
          <p className="text-sm text-muted mt-1.5 line-clamp-2 leading-relaxed">{product.description}</p>
          {isEtsy && <p className="text-xs text-ink-2 mt-2 italic">From our own handmade Etsy shop</p>}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className={isEtsy ? "font-display text-xl font-medium text-ink" : "text-sm font-semibold text-ink-2"}>{priceLabel(product)}</span>
          <a
            href={href}
            target="_blank"
            rel={isEtsy ? "noopener noreferrer" : "noopener noreferrer nofollow sponsored"}
            className="py-2.5 px-4 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors"
          >
            {isEtsy ? "Shop on Etsy" : soldOut && backup ? "See a similar pick" : "See price on Amazon"}
          </a>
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
