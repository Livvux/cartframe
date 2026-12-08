import type { Cart, CartLine, CartLineNotice, CommerceAdapter, Product, ProductVariant } from "@/registry/cartframe/lib/commerce"

export type DemoAdapter = CommerceAdapter & {
  /** Make the next cart mutation fail once, to exercise error and retry states. */
  failNextMutation(): void
  /** Raise the first line's price and cut the last line's stock, as if the backend changed while the cart sat open. */
  simulateChange(): void
  clearCart(): Promise<Cart>
}

type Options = {
  products: Product[]
  currencyCode?: string
  /** localStorage key; omit to keep the cart in memory only. */
  storageKey?: string
  /** Artificial latency so pending states are visible. */
  latencyMs?: number
  /** Where the simulated checkout handoff points. */
  checkoutPath?: string
}

/** `unitPrice` is the amount the shopper last confirmed, in minor units. */
type StoredLine = { id: string; variantId: string; quantity: number; unitPrice?: number }

export class CartError extends Error {}

export function createDemoAdapter({
  products,
  currencyCode = "EUR",
  storageKey,
  latencyMs = 0,
  checkoutPath = "/checkout",
}: Options): DemoAdapter {
  const cartId = "demo-cart"
  let lines: StoredLine[] = read()
  let failNext = false
  const priceOverride = new Map<string, number>()
  const stockOverride = new Map<string, number>()
  const notices = new Map<string, CartLineNotice[]>()

  /** Live backend price and stock, including simulated changes. */
  function live(variant: ProductVariant) {
    const stock = stockOverride.get(variant.id) ?? variant.quantityAvailable
    return {
      price: priceOverride.get(variant.id) ?? variant.price.amount,
      stock,
      soldOut: variant.availability === "out_of_stock" || stock === 0,
    }
  }

  function read(): StoredLine[] {
    if (!storageKey || typeof localStorage === "undefined") return []
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]")
      return Array.isArray(parsed) ? parsed.filter(isStoredLine) : []
    } catch {
      return []
    }
  }

  function write() {
    if (!storageKey || typeof localStorage === "undefined") return
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines))
    } catch {
      // Storage can be unavailable (private mode); the in-memory cart still works.
    }
  }

  function lookup(variantId: string) {
    for (const product of products) {
      const variant = product.variants.find((v) => v.id === variantId)
      if (variant) return { product, variant }
    }
  }

  function snapshot(): Cart {
    const cartLines: CartLine[] = []
    for (const l of lines) {
      const found = lookup(l.variantId)
      if (!found) continue
      const { product, variant } = found
      const unit = l.unitPrice ?? live(variant).price
      cartLines.push({
        id: l.id,
        variantId: variant.id,
        productHandle: product.handle,
        productTitle: product.title,
        variantTitle: variant.title,
        image: variant.image ?? product.images[0],
        unitPrice: { amount: unit, currencyCode: variant.price.currencyCode },
        quantity: l.quantity,
        lineTotal: { amount: unit * l.quantity, currencyCode: variant.price.currencyCode },
        ...(notices.has(l.id) && { notices: notices.get(l.id) }),
      })
    }
    return {
      id: cartId,
      lines: cartLines,
      totalQuantity: cartLines.reduce((n, l) => n + l.quantity, 0),
      subtotal: { amount: cartLines.reduce((n, l) => n + l.lineTotal.amount, 0), currencyCode },
    }
  }

  async function mutate(fn: () => void) {
    await delay(latencyMs)
    if (failNext) {
      failNext = false
      throw new CartError("The cart could not be updated. Nothing was changed.")
    }
    fn()
    notices.clear()
    write()
    return snapshot()
  }

  function checkQuantity(variantId: string, quantity: number) {
    const found = lookup(variantId)
    if (!found) throw new CartError("This item is no longer available.")
    const { stock, soldOut } = live(found.variant)
    if (soldOut) throw new CartError(`${found.variant.title} is sold out.`)
    if (!Number.isInteger(quantity) || quantity < 1) throw new CartError("Quantity must be at least 1.")
    if (stock !== undefined && quantity > stock) throw new CartError(`Only ${stock} available.`)
  }

  /** Re-check every line against live price and stock; returns true if a price or quantity changed. */
  function reconfirm() {
    let changed = false
    for (const l of lines) {
      const found = lookup(l.variantId)
      if (!found) continue
      const { price, stock, soldOut } = live(found.variant)
      if (soldOut) {
        notices.set(l.id, [{ kind: "sold_out" }])
        continue
      }
      // One notice per kind, keeping the value the shopper last saw before any change.
      const byKind = new Map((notices.get(l.id) ?? []).filter((n) => n.kind !== "sold_out").map((n) => [n.kind, n]))
      let lineChanged = false
      if (stock !== undefined && l.quantity > stock) {
        if (!byKind.has("quantity_reduced")) byKind.set("quantity_reduced", { kind: "quantity_reduced", previousQuantity: l.quantity })
        l.quantity = stock
        lineChanged = true
      }
      const confirmed = l.unitPrice ?? price
      if (confirmed !== price) {
        const previousUnitPrice = { amount: confirmed, currencyCode: found.variant.price.currencyCode }
        if (!byKind.has("price_changed")) byKind.set("price_changed", { kind: "price_changed", previousUnitPrice })
        lineChanged = true
      }
      l.unitPrice = price
      if (lineChanged) {
        notices.set(l.id, [...byKind.values()])
        changed = true
      }
    }
    return changed
  }

  return {
    async getProducts() {
      await delay(latencyMs)
      return products
    },
    async getProduct(handle) {
      await delay(latencyMs)
      return products.find((p) => p.handle === handle)
    },
    async getCart() {
      return snapshot()
    },
    addLine(variantId, quantity) {
      return mutate(() => {
        const existing = lines.find((l) => l.variantId === variantId)
        const next = (existing?.quantity ?? 0) + quantity
        checkQuantity(variantId, next)
        // An existing line keeps its confirmed price; checkout re-confirms it with a notice.
        if (existing) existing.quantity = next
        else lines.push({ id: `line-${variantId}`, variantId, quantity, unitPrice: live(lookup(variantId)!.variant).price })
      })
    },
    updateLine(lineId, quantity) {
      return mutate(() => {
        const line = lines.find((l) => l.id === lineId)
        if (!line) throw new CartError("This line is no longer in the cart.")
        checkQuantity(line.variantId, quantity)
        line.quantity = quantity
      })
    },
    removeLine(lineId) {
      return mutate(() => {
        lines = lines.filter((l) => l.id !== lineId)
      })
    },
    async createCheckout(id) {
      await delay(latencyMs)
      if (id !== cartId || lines.length === 0) throw new CartError("The cart is empty.")
      if (reconfirm()) {
        write()
        throw new CartError("Some prices or stock changed since you added them. Review your cart, then check out again.")
      }
      if (lines.some((l) => notices.get(l.id)?.some((n) => n.kind === "sold_out"))) {
        throw new CartError("Remove sold-out items to check out.")
      }
      notices.clear()
      return { url: `${checkoutPath}?cart=${encodeURIComponent(id)}`, simulated: true }
    },
    failNextMutation() {
      failNext = true
    },
    simulateChange() {
      const first = lines[0]
      const last = lines[lines.length - 1]
      const found = first && lookup(first.variantId)
      if (!found) return
      priceOverride.set(found.variant.id, live(found.variant).price + 500)
      if (last.quantity > 1) stockOverride.set(last.variantId, last.quantity - 1)
    },
    clearCart() {
      return mutate(() => {
        lines = []
      })
    },
  }
}

function isStoredLine(v: unknown): v is StoredLine {
  if (typeof v !== "object" || v === null) return false
  const l = v as Record<string, unknown>
  return (
    typeof l.id === "string" &&
    typeof l.variantId === "string" &&
    Number.isInteger(l.quantity) &&
    (l.quantity as number) > 0 &&
    (l.unitPrice === undefined || Number.isInteger(l.unitPrice))
  )
}

function delay(ms: number) {
  return ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve()
}
