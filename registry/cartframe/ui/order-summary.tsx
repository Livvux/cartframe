import { cn } from "@/lib/utils"
import type { Cart } from "@/registry/cartframe/lib/commerce"
import { Price } from "@/registry/cartframe/ui/price"

export function OrderSummary({
  cart,
  note = "Shipping and taxes are calculated at checkout.",
  className,
}: {
  cart: Cart
  /** Fine print under the subtotal; digital stores usually describe delivery instead of shipping. */
  note?: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2 text-sm", className)}>
      <dl className="flex flex-col gap-2">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Items</dt>
          <dd className="tabular-nums">{cart.totalQuantity}</dd>
        </div>
        <div className="flex justify-between gap-4 text-base font-semibold">
          <dt>Subtotal</dt>
          <dd>
            <Price money={cart.subtotal} />
          </dd>
        </div>
      </dl>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}
