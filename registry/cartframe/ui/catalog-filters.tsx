"use client"

import { useId, useState } from "react"
import { cn } from "@/lib/utils"
import { sortOptions, type CatalogQuery } from "@/registry/cartframe/lib/catalog"
import type { Category } from "@/registry/cartframe/lib/commerce"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"

const field = `min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm ${focusRing}`

/**
 * Plain GET form: filters live in the URL, work without JavaScript and survive reload and sharing.
 * Pair with parseCatalogQuery() and queryCatalog() on the page that renders `action`.
 */
export function CatalogFilters({
  action,
  query,
  categories,
  priceMax,
  currencyCode,
  className,
}: {
  action: string
  query: CatalogQuery
  categories: Category[]
  /** Slider ceiling in whole currency units, see priceCeiling(). */
  priceMax: number
  currencyCode: string
  className?: string
}) {
  const initial = query.maxPrice === undefined ? priceMax : Math.min(priceMax, query.maxPrice / 100)
  const [max, setMax] = useState(initial)
  const priceId = useId()
  const price = new Intl.NumberFormat("en", { style: "currency", currency: currencyCode, maximumFractionDigits: 0 })

  return (
    <form action={action} method="get" role="search" aria-label="Filter products" className={cn("flex flex-col gap-5 text-sm", className)}>
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">Search</span>
        <input type="search" name="q" defaultValue={query.q} className={field} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">Category</span>
        <select name="category" defaultValue={query.category ?? ""} className={field}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.handle} value={c.handle}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={priceId} className="flex justify-between gap-2 font-medium">
          Max price
          <output htmlFor={priceId} className="font-normal tabular-nums">
            {price.format(max)}
          </output>
        </label>
        <input
          id={priceId}
          type="range"
          name="max"
          min={0}
          max={priceMax}
          step={1}
          value={max}
          onChange={(e) => setMax(Number(e.target.value))}
          aria-valuetext={price.format(max)}
          className={cn("h-11 w-full accent-primary", focusRing)}
        />
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="stock" value="1" defaultChecked={query.inStock} className={cn("size-5 accent-primary", focusRing)} />
        In stock only
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">Sort by</span>
        <select name="sort" defaultValue={query.sort} className={field}>
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2">
        <button type="submit" className={cn(buttonStyles.primary, "flex-1")}>
          Apply
        </button>
        <a href={action} className={buttonStyles.secondary}>
          Clear
        </a>
      </div>
    </form>
  )
}
