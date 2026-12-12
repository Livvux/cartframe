"use client"

import { useId, useState } from "react"
import { cn } from "@/lib/utils"
import { productAvailability, type Product } from "@/registry/cartframe/lib/commerce"
import { focusRing, mediaImage, mediaPlate } from "@/registry/cartframe/lib/styles"
import { ProductPrice } from "@/registry/cartframe/ui/price"
import { MediaPlaceholder, type LinkLike } from "@/registry/cartframe/ui/product-card"
import { StockBadge } from "@/registry/cartframe/ui/stock-badge"

/** Match specs by label in first-seen order, even when products omit or reorder them. */
export function ProductComparison({
  products,
  productHref,
  title = "Compare products",
  linkAs: Link = "a",
  className,
}: {
  products: readonly Product[]
  productHref: (handle: string) => string
  title?: string
  linkAs?: LinkLike
  className?: string
}) {
  const titleId = useId()
  const [differencesOnly, setDifferencesOnly] = useState(false)
  if (products.length < 2) return null

  const columns = products.map((p) => new Map(p.specs.map(({ label, value }) => [label, value])))
  const labels = new Set(columns.flatMap((column) => [...column.keys()]))
  const rows = [...labels].map((label) => {
    const values = columns.map((column) => column.get(label))
    return { label, values, differs: new Set(values).size > 1 }
  })
  const visible = differencesOnly ? rows.filter((row) => row.differs) : rows
  const sticky = "sticky start-0 z-10 bg-background pe-2 text-start font-medium"

  return (
    <section className={cn("@container min-w-0 wrap-anywhere", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h2 id={titleId} className="cf-heading text-2xl @lg:text-3xl">{title}</h2>
        {rows.some((row) => !row.differs) && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              className={cn("size-4 accent-primary", focusRing)}
              checked={differencesOnly}
              onChange={(event) => setDifferencesOnly(event.target.checked)}
            />
            Differences only
          </label>
        )}
      </div>
      <div
        role="region"
        aria-labelledby={titleId}
        tabIndex={0}
        className={cn("scroll-ps-16 overflow-x-auto @lg:scroll-ps-32", focusRing)}
      >
        <table aria-labelledby={titleId} className="w-full table-fixed border-separate border-spacing-0 text-start text-sm">
          <thead>
            <tr>
              <th scope="col" className={cn(sticky, "w-16 pb-4 align-bottom @lg:w-32")}>Product</th>
              {products.map((product) => {
                const image = product.images[0]
                return (
                  <th key={product.id} scope="col" className="w-24 px-1 pt-1 pb-4 text-start align-top font-medium @lg:w-40 @lg:px-4">
                    <div className="group relative">
                      <div className="mb-3 max-w-40">
                        {image ? (
                          <div className={mediaPlate}>
                            <img
                              src={image.url}
                              alt={image.alt}
                              width={image.width}
                              height={image.height}
                              loading="lazy"
                              className={cn(mediaImage, "motion-safe:transition-transform motion-safe:group-hover:scale-[1.03]")}
                            />
                          </div>
                        ) : <MediaPlaceholder />}
                      </div>
                      <Link
                        href={productHref(product.handle)}
                        className={cn("block rounded-sm underline-offset-4 after:absolute after:inset-0 group-hover:underline", focusRing)}
                      >
                        {product.title}
                      </Link>
                    </div>
                    <ProductPrice product={product} className="mt-1 block font-normal" />
                    <StockBadge availability={productAvailability(product)} digital={product.kind === "digital"} className="mt-2" />
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map(({ label, values }) => (
              <tr key={label} className="align-top">
                <th scope="row" className={cn(sticky, "border-t border-border py-4")}>{label}</th>
                {values.map((value, i) => (
                  <td key={products[i].id} className="border-t border-border px-1 py-4 @lg:px-4">
                    {value ?? <span className="text-muted-foreground">Not listed</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > 0 && !visible.length && (
        <p role="status" className="border-t border-border pt-4 text-sm text-muted-foreground">All listed specifications match.</p>
      )}
    </section>
  )
}
