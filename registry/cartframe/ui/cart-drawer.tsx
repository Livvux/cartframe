"use client"

import { useEffect, useId, useRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { useCart } from "@/registry/cartframe/lib/cart"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"
import { CartAlert } from "@/registry/cartframe/ui/cart-alert"
import { OrderSummary } from "@/registry/cartframe/ui/order-summary"
import { Price } from "@/registry/cartframe/ui/price"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"
import { QuantitySelector } from "@/registry/cartframe/ui/quantity-selector"
import { RouterLink } from "@/registry/cartframe/ui/link-provider"

type CartPanelProps = {
  productHref(handle: string): string
  linkAs?: LinkLike
  /** Shown above the checkout button, e.g. to state that a demo checkout is simulated. */
  checkoutNote?: ReactNode
  /** "Cart" or "Basket", matching the store's vocabulary. */
  title?: string
  /** Fine print under the subtotal, passed to <OrderSummary>. */
  orderNote?: string
  /** Full cart page; adds a "View cart" link under checkout. */
  cartHref?: string
}

/** Native modal dialog: focus trap, Escape and inert background come from the platform. */
export function CartDrawer(props: CartPanelProps) {
  const { open, setOpen } = useCart()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-background text-foreground backdrop:bg-black/50 sm:border-l sm:border-border"
    >
      <CartPanel {...props} titleId={titleId} onClose={() => setOpen(false)} />
    </dialog>
  )
}

/** Cart contents without the dialog, for inline use (cart page, previews). */
export function CartPanel({
  productHref,
  linkAs,
  checkoutNote,
  title = "Cart",
  orderNote,
  cartHref,
  titleId,
  onClose,
}: CartPanelProps & { titleId?: string; onClose?: () => void }) {
  const Link = linkAs ?? RouterLink
  const { cart, pending } = useCart()
  const fallbackId = useId()
  const lines = cart?.lines ?? []

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-border px-5 py-3">
        <h2 id={titleId ?? fallbackId} className="cf-heading text-lg">
          {title} {cart && cart.totalQuantity > 0 && <span className="text-muted-foreground">({cart.totalQuantity})</span>}
        </h2>
        {onClose && (
          <button type="button" className={buttonStyles.icon} aria-label={`Close ${title.toLowerCase()}`} onClick={onClose}>
            <span aria-hidden>✕</span>
          </button>
        )}
      </header>

      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="cf-heading text-lg">Your {title.toLowerCase()} is empty</p>
          {onClose && (
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              Continue shopping
            </button>
          )}
        </div>
      ) : (
        <CartLines title={title} productHref={productHref} linkAs={Link} className="flex-1 overflow-y-auto px-5" />
      )}

      {cart && lines.length > 0 && (
        <footer className="flex flex-col gap-4 border-t border-border p-5">
          <CartCheckout orderNote={orderNote} checkoutNote={checkoutNote} />
          {cartHref && (
            <Link href={cartHref} onClick={onClose} className={cn("text-center text-sm underline underline-offset-4", focusRing)}>
              View {title.toLowerCase()}
            </Link>
          )}
        </footer>
      )}
      <p aria-live="polite" className="sr-only">
        {pending ? "Updating cart" : ""}
      </p>
    </div>
  )
}

/** Line items with quantity and remove controls; shared by the drawer and the cart page. */
export function CartLines({
  title = "Cart",
  productHref,
  linkAs,
  className,
}: Pick<CartPanelProps, "title" | "productHref" | "linkAs"> & { className?: string }) {
  const Link = linkAs ?? RouterLink
  const { cart, pending, updateQuantity, removeLine } = useCart()
  const lines = cart?.lines ?? []
  return (
    <ul aria-label={`${title} items`} aria-busy={pending} className={cn("divide-y divide-border", className)}>
      {lines.map((line) => (
        <li key={line.id} className="flex gap-4 py-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-md bg-(--cf-media-bg)">
            {line.image ? (
              <img src={line.image.url} alt="" className="size-full object-contain p-1.5" />
            ) : (
              <span className="grid size-full place-items-center text-[10px] text-muted-foreground uppercase">No image</span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <Link href={productHref(line.productHandle)} className={cn("font-medium hover:underline", focusRing)}>
                  {line.productTitle}
                </Link>
                <p className="text-sm text-muted-foreground">{line.variantTitle}</p>
                <p className="text-sm text-muted-foreground">
                  <Price money={line.unitPrice} /> each
                </p>
                {line.notices?.map((n) => (
                  <p key={n.kind} className="text-sm font-medium text-destructive">
                    {n.kind === "price_changed" ? (
                      <>
                        Price changed from <Price money={n.previousUnitPrice} /> to <Price money={line.unitPrice} />
                      </>
                    ) : n.kind === "quantity_reduced" ? (
                      `Only ${line.quantity} available; quantity reduced from ${n.previousQuantity}`
                    ) : (
                      "Sold out. Remove it to check out."
                    )}
                  </p>
                ))}
              </div>
              <Price money={line.lineTotal} className="text-sm font-medium" />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <QuantitySelector
                label={`Quantity`}
                value={line.quantity}
                disabled={pending}
                onChange={(q) => updateQuantity(line.id, q)}
                className="[&>label]:sr-only"
              />
              <button
                type="button"
                disabled={pending}
                onClick={() => removeLine(line.id)}
                className={cn("min-h-11 px-2 text-sm underline underline-offset-4 disabled:opacity-50", focusRing)}
              >
                Remove<span className="sr-only"> {line.productTitle}</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Subtotal, cart errors and the checkout button. */
export function CartCheckout({ orderNote, checkoutNote }: Pick<CartPanelProps, "orderNote" | "checkoutNote">) {
  const { cart, pending, checkout } = useCart()
  if (!cart) return null
  return (
    <>
      <OrderSummary cart={cart} note={orderNote} />
      <CartAlert />
      {checkoutNote && <p className="text-xs text-muted-foreground">{checkoutNote}</p>}
      <button type="button" className={buttonStyles.primary} disabled={pending} onClick={checkout}>
        {pending ? "Updating…" : "Checkout"}
      </button>
    </>
  )
}
