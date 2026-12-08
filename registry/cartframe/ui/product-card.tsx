import type { ElementType, ReactNode } from "react"
import { cn } from "@/lib/utils"
import { productAvailability, type Product } from "@/registry/cartframe/lib/commerce"
import { focusRing, mediaImage, mediaPlate } from "@/registry/cartframe/lib/styles"
import { ProductPrice } from "@/registry/cartframe/ui/price"
import { StockBadge } from "@/registry/cartframe/ui/stock-badge"

export type LinkLike = ElementType<{ href: string; className?: string; children?: ReactNode; onClick?: () => void }>

export function MediaPlaceholder({ className }: { className?: string }) {
  return (
    <div role="img" aria-label="No image available" className={cn(mediaPlate, "grid place-items-center", className)}>
      <span aria-hidden className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        No image
      </span>
    </div>
  )
}

export function ProductCard({
  product,
  href,
  linkAs: Link = "a",
  action,
  showStock = true,
  className,
}: {
  product: Product
  href: string
  /** Router link component, e.g. next/link. Defaults to a plain anchor. */
  linkAs?: LinkLike
  /** Optional control under the price, e.g. <QuickAdd />; sits above the card's stretched link. */
  action?: ReactNode
  showStock?: boolean
  className?: string
}) {
  const image = product.images[0]
  const availability = productAvailability(product)
  return (
    <article className={cn("group relative flex h-full flex-col gap-3", className)}>
      <div className="relative">
        {image ? (
          <div className={mediaPlate}>
            <img
              src={image.url}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading="lazy"
              className={cn(mediaImage, "transition-transform duration-500 motion-safe:group-hover:scale-[1.03]")}
            />
          </div>
        ) : (
          <MediaPlaceholder />
        )}
        {availability === "out_of_stock" && (
          <span className="absolute bottom-3 left-3 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">
            Sold out
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-sm leading-snug">
          <Link href={href} className={cn("rounded-sm group-hover:underline after:absolute after:inset-0", focusRing)}>
            {product.title}
          </Link>
        </h3>
        <ProductPrice product={product} className="text-base" />
        {showStock && availability !== "out_of_stock" && (
          <StockBadge availability={availability} digital={product.kind === "digital"} />
        )}
        {action && <div className="relative z-10 mt-auto pt-2">{action}</div>}
      </div>
    </article>
  )
}

export function ProductGrid({ children, className, label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <ul
      aria-label={label}
      className={cn("grid grid-cols-2 gap-x-(--cf-gap) gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(var(--cf-card-min),1fr))]", className)}
    >
      {children}
    </ul>
  )
}
