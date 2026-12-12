"use client"

import { useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { defaultSelection, findVariant, type Product } from "@/registry/cartframe/lib/commerce"
import { MediaCarousel } from "@/registry/cartframe/ui/media-carousel"
import { ProductBuyBox } from "@/registry/cartframe/ui/product-buy-box"

/** Gallery + buy box; the gallery follows the selected variant's image. */
export function ProductDetail({
  product,
  addLabel,
  embedded,
  children,
  className,
}: {
  product: Product
  addLabel?: string
  embedded?: boolean
  /** Rendered inside the buy box, below the specs. */
  children?: ReactNode
  className?: string
}) {
  const [activeUrl, setActiveUrl] = useState(() => findVariant(product, defaultSelection(product))?.image?.url)
  return (
    <div className={cn("grid items-start gap-(--cf-gap) lg:grid-cols-[1.15fr_1fr]", className)}>
      <MediaCarousel images={product.images} label={`${product.title} images`} activeUrl={activeUrl} />
      <ProductBuyBox product={product} addLabel={addLabel} embedded={embedded} onVariantChange={(v) => v?.image && setActiveUrl(v.image.url)}>
        {children}
      </ProductBuyBox>
    </div>
  )
}
