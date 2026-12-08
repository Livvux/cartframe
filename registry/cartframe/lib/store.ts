import type { Campaign, Category, Product } from "@/registry/cartframe/lib/commerce"

/**
 * Everything a store template needs, as plain data, so it can be passed from server routes to client blocks.
 * layout: boutique = campaign hero first (photo-led goods); catalog = filters and grid first;
 * packages = category sidebar with explicit contents (digital goods).
 */
export type StoreConfig = {
  slug: string
  name: string
  tagline: string
  layout: "boutique" | "catalog" | "packages"
  categories: Category[]
  products: Product[]
  campaign: Campaign
  /** What the catalog calls its items, e.g. "product" or "package". */
  noun: string
  pageSize: number
  currencyCode: string
  cartTitle: string
  addLabel: string
  orderNote: string
  /** Shown under the checkout button, e.g. that a demo checkout is simulated. */
  checkoutNote?: string
  /** Shown in the footer, e.g. that prices and stock are test data. */
  notice?: string
}

/** Notes for the bundled demo stores, which run on the demo adapter. Remove them once a real adapter is wired in. */
export const demoNotes = {
  checkoutNote: "Demo store: checkout is simulated. No payment is taken and no order is created.",
  notice: "This is a demo store. Prices and stock are test data; checkout is simulated.",
}

/** Route paths under `base` ("" or "/" for a store at the site root, "/shop" for a sub-path). */
export function storeLinks(base: string) {
  const b = base.replace(/\/+$/, "")
  return {
    home: b || "/",
    catalog: (category?: string) => `${b}/catalog${category ? `?category=${encodeURIComponent(category)}` : ""}`,
    product: (handle: string) => `${b}/products/${encodeURIComponent(handle)}`,
    cart: `${b}/cart`,
    checkout: `${b}/checkout`,
  }
}

export type StoreLinks = ReturnType<typeof storeLinks>
