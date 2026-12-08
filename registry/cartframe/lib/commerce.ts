// Provider-agnostic commerce contract. Amounts are integer minor units (cents) from the backend.

export type Money = { amount: number; currencyCode: string }

export type Media = { url: string; alt: string; width: number; height: number }

export type Availability = "in_stock" | "low_stock" | "out_of_stock"

export type ProductOption = { name: string; values: string[] }

export type ProductVariant = {
  id: string
  title: string
  selectedOptions: Record<string, string>
  price: Money
  availability: Availability
  /** Units the backend reports as purchasable; undefined means no limit (e.g. digital goods). */
  quantityAvailable?: number
  image?: Media
}

export type Category = { handle: string; title: string; image?: Media }

/** Copy and image for a campaign hero. */
export type Campaign = { image: Media; eyebrow?: string; heading: string; body?: string; cta?: string }

export type Product = {
  id: string
  handle: string
  title: string
  description: string
  kind: "physical" | "digital"
  /** Category handle; one per product keeps navigation and filters predictable. */
  category: string
  images: Media[]
  options: ProductOption[]
  variants: ProductVariant[]
  specs: { label: string; value: string }[]
  /** What the buyer receives, listed explicitly (bundles, digital packages). */
  contents?: string[]
  /** Where the product works, e.g. platforms or editions. */
  compatibility?: { label: string; value: string }[]
  /** Longer sections such as materials or care, rendered as disclosures. */
  details?: { title: string; body: string }[]
}

/** Why a line changed when the backend re-confirmed it before checkout. */
export type CartLineNotice =
  | { kind: "price_changed"; previousUnitPrice: Money }
  | { kind: "quantity_reduced"; previousQuantity: number }
  | { kind: "sold_out" }

export type CartLine = {
  id: string
  variantId: string
  productHandle: string
  productTitle: string
  variantTitle: string
  image?: Media
  unitPrice: Money
  quantity: number
  lineTotal: Money
  /** Set after a checkout attempt found this line changed; shown until the next cart update. */
  notices?: CartLineNotice[]
}

export type Cart = {
  id: string
  lines: CartLine[]
  totalQuantity: number
  subtotal: Money
}

export type CheckoutHandoff = { url: string; simulated: boolean }

export interface CommerceAdapter {
  getProducts(): Promise<Product[]>
  getProduct(handle: string): Promise<Product | undefined>
  getCart(): Promise<Cart>
  addLine(variantId: string, quantity: number): Promise<Cart>
  updateLine(lineId: string, quantity: number): Promise<Cart>
  removeLine(lineId: string): Promise<Cart>
  createCheckout(cartId: string): Promise<CheckoutHandoff>
}

export function formatMoney(money: Money, locale = "en") {
  return new Intl.NumberFormat(locale, { style: "currency", currency: money.currencyCode }).format(
    money.amount / 100,
  )
}

export function isPurchasable(variant: ProductVariant | undefined) {
  return !!variant && variant.availability !== "out_of_stock"
}

export function findVariant(product: Product, selected: Record<string, string>) {
  return product.variants.find((v) =>
    product.options.every((o) => v.selectedOptions[o.name] === selected[o.name]),
  )
}

/** First purchasable variant, else the first variant. */
export function defaultSelection(product: Product): Record<string, string> {
  const v = product.variants.find(isPurchasable) ?? product.variants[0]
  return { ...(v?.selectedOptions ?? {}) }
}

/** Availability of picking `value` for `option` while keeping the other current selections. */
export function optionValueAvailability(
  product: Product,
  selected: Record<string, string>,
  option: string,
  value: string,
): Availability | "unavailable" {
  const v = findVariant(product, { ...selected, [option]: value })
  return v ? v.availability : "unavailable"
}

export function priceRange(product: Product): { min: Money; max: Money } | undefined {
  const prices = product.variants.map((v) => v.price)
  if (!prices.length) return undefined
  const sorted = [...prices].sort((a, b) => a.amount - b.amount)
  return { min: sorted[0], max: sorted[sorted.length - 1] }
}

/** Overall product availability: in stock if any variant is, low if only low ones are. */
export function productAvailability(product: Product): Availability {
  const states = product.variants.map((v) => v.availability)
  if (states.includes("in_stock")) return "in_stock"
  if (states.includes("low_stock")) return "low_stock"
  return "out_of_stock"
}
