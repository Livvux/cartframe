import { priceRange, productAvailability, type Product } from "@/registry/cartframe/lib/commerce"

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "title", label: "Alphabetically, A–Z" },
] as const

export type SortKey = (typeof sortOptions)[number]["value"]

export type CatalogQuery = {
  category?: string
  q?: string
  /** Upper price bound in minor units. */
  maxPrice?: number
  inStock?: boolean
  sort: SortKey
  /** 1-based; clamped by paginate(). */
  page: number
}

type Params = Record<string, string | string[] | undefined>
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Parse URL search params into a query; unknown or malformed values fall back to defaults. */
export function parseCatalogQuery(params: Params): CatalogQuery {
  const sort = sortOptions.find((o) => o.value === first(params.sort))?.value ?? "featured"
  const max = Number.parseInt(first(params.max) ?? "", 10)
  const q = first(params.q)?.trim()
  return {
    category: first(params.category) || undefined,
    q: q || undefined,
    maxPrice: Number.isFinite(max) && max >= 0 ? max * 100 : undefined,
    inStock: first(params.stock) === "1" || undefined,
    sort,
    page: Math.max(1, Number.parseInt(first(params.page) ?? "", 10) || 1),
  }
}

/** The query as a URL search string (inverse of parseCatalogQuery), e.g. for pagination links. */
export function catalogSearch(query: CatalogQuery, page = query.page) {
  const params = new URLSearchParams()
  if (query.q) params.set("q", query.q)
  if (query.category) params.set("category", query.category)
  if (query.maxPrice !== undefined) params.set("max", String(query.maxPrice / 100))
  if (query.inStock) params.set("stock", "1")
  if (query.sort !== "featured") params.set("sort", query.sort)
  if (page > 1) params.set("page", String(page))
  const search = params.toString()
  return search ? `?${search}` : ""
}

/** Slice one page; out-of-range pages clamp to the nearest valid page. */
export function paginate<T>(items: T[], page: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), pageCount)
  return { items: items.slice((current - 1) * pageSize, current * pageSize), page: current, pageCount }
}

const minPrice = (p: Product) => priceRange(p)?.min.amount ?? 0

export function queryCatalog(products: Product[], query: CatalogQuery): Product[] {
  const q = query.q?.toLowerCase()
  const matches = products.filter(
    (p) =>
      (!query.category || p.category === query.category) &&
      (!q || `${p.title} ${p.description}`.toLowerCase().includes(q)) &&
      (query.maxPrice === undefined || minPrice(p) <= query.maxPrice) &&
      (!query.inStock || productAvailability(p) !== "out_of_stock"),
  )
  switch (query.sort) {
    case "price-asc":
      return [...matches].sort((a, b) => minPrice(a) - minPrice(b))
    case "price-desc":
      return [...matches].sort((a, b) => minPrice(b) - minPrice(a))
    case "title":
      return [...matches].sort((a, b) => a.title.localeCompare(b.title))
    default:
      return matches
  }
}

/** Highest variant price in whole currency units, rounded up; the price slider's maximum. */
export function priceCeiling(products: Product[]) {
  return Math.ceil(Math.max(0, ...products.map((p) => priceRange(p)?.max.amount ?? 0)) / 100)
}
