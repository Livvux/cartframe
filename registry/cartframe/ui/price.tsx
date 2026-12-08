import { cn } from "@/lib/utils"
import { formatMoney, priceRange, type Money, type Product } from "@/registry/cartframe/lib/commerce"

export function Price({ money, className }: { money: Money; className?: string }) {
  return <span className={cn("tabular-nums", className)}>{formatMoney(money)}</span>
}

/** Single price, or "From" the lowest variant price when variants differ. */
export function ProductPrice({ product, className }: { product: Product; className?: string }) {
  const range = priceRange(product)
  if (!range) return null
  const varies = range.min.amount !== range.max.amount
  return (
    <span className={cn("tabular-nums", className)}>
      {varies && "From "}
      {formatMoney(range.min)}
    </span>
  )
}
