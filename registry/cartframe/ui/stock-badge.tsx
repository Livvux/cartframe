import { cn } from "@/lib/utils"
import type { Availability } from "@/registry/cartframe/lib/commerce"

const labels: Record<Availability, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Sold out",
}

/** Stock is conveyed by text and marker shape, never by colour alone. */
export function StockBadge({
  availability,
  quantityAvailable,
  digital = false,
  className,
}: {
  availability: Availability
  quantityAvailable?: number
  digital?: boolean
  className?: string
}) {
  const label =
    digital && availability !== "out_of_stock"
      ? "Digital delivery"
      : availability === "low_stock" && quantityAvailable !== undefined
        ? `Only ${quantityAvailable} left`
        : labels[availability]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        availability === "out_of_stock" ? "text-muted-foreground" : "text-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-block size-2 shrink-0 rounded-full",
          availability === "in_stock" && "bg-primary",
          availability === "low_stock" && "border-2 border-primary",
          availability === "out_of_stock" && "h-0.5 w-2.5 rounded-none bg-muted-foreground",
        )}
      />
      {label}
    </span>
  )
}
