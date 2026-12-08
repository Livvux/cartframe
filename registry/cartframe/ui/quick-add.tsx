"use client"

import { cn } from "@/lib/utils"
import { useCart } from "@/registry/cartframe/lib/cart"
import { isPurchasable, productAvailability, type Product } from "@/registry/cartframe/lib/commerce"
import { buttonStyles } from "@/registry/cartframe/lib/styles"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"

/** Adds single-variant products directly; products with choices link to their page instead. */
export function QuickAdd({
  product,
  href,
  linkAs,
  label = "Add to cart",
  className,
}: {
  product: Product
  href: string
  linkAs?: LinkLike
  label?: string
  className?: string
}) {
  const Link = linkAs ?? RouterLink
  const { addItem, pending } = useCart()
  const classes = cn(buttonStyles.secondary, "w-full", className)
  if (product.variants.length > 1) {
    return (
      <Link href={href} className={classes} aria-label={`Choose options for ${product.title}`}>
        Choose options
      </Link>
    )
  }
  const variant = product.variants[0]
  const soldOut = productAvailability(product) === "out_of_stock" || !isPurchasable(variant)
  return (
    <button
      type="button"
      className={classes}
      disabled={soldOut || pending}
      aria-label={`${soldOut ? "Sold out" : label}: ${product.title}`}
      onClick={() => variant && addItem(variant.id, 1)}
    >
      {soldOut ? "Sold out" : label}
    </button>
  )
}
