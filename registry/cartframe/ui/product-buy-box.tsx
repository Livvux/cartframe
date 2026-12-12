"use client"

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"
import { useCart } from "@/registry/cartframe/lib/cart"
import { defaultSelection, findVariant, isPurchasable, type Product, type ProductVariant } from "@/registry/cartframe/lib/commerce"
import { buttonStyles } from "@/registry/cartframe/lib/styles"
import { CartAlert } from "@/registry/cartframe/ui/cart-alert"
import { Price } from "@/registry/cartframe/ui/price"
import { QuantitySelector } from "@/registry/cartframe/ui/quantity-selector"
import { StockBadge } from "@/registry/cartframe/ui/stock-badge"
import { VariantPicker } from "@/registry/cartframe/ui/variant-picker"

export function ProductBuyBox({
  product,
  onVariantChange,
  embedded = false,
  addLabel = "Add to cart",
  children,
  className,
}: {
  product: Product
  /** Inline examples and quick views use a secondary heading without a viewport-wide buy bar. */
  embedded?: boolean
  onVariantChange?(variant: ProductVariant | undefined): void
  addLabel?: string
  /** Extra sections under the specs, e.g. <ProductFacts> or <ProductAccordions>. */
  children?: ReactNode
  className?: string
}) {
  const { addItem, pending } = useCart()
  const [selected, setSelected] = useState(() => defaultSelection(product))
  const [quantity, setQuantity] = useState(1)
  const variant = findVariant(product, selected)
  const purchasable = isPurchasable(variant)
  const max = variant?.quantityAvailable || 99
  const mainButton = useRef<HTMLButtonElement>(null)
  const Title = embedded ? "h2" : "h1"
  const scrolledPast = useScrolledPast(mainButton, embedded)
  const label = !variant ? "Unavailable" : !purchasable ? "Sold out" : pending ? "Adding…" : addLabel
  const add = () => variant && addItem(variant.id, quantity)

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-col gap-3">
        <Title className="cf-heading text-3xl sm:text-4xl">{product.title}</Title>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {variant && <Price money={variant.price} className="text-xl" />}
          {variant && (
            <StockBadge availability={variant.availability} quantityAvailable={variant.quantityAvailable} digital={product.kind === "digital"} />
          )}
        </div>
        <p className="max-w-prose text-muted-foreground">{product.description}</p>
      </div>

      <VariantPicker
        product={product}
        selected={selected}
        onChange={(next) => {
          setSelected(next)
          setQuantity(1)
          onVariantChange?.(findVariant(product, next))
        }}
      />

      {/* Digital packages are bought once per account; quantity options live in variants. */}
      {purchasable && product.kind === "physical" && <QuantitySelector value={quantity} onChange={setQuantity} max={max} disabled={pending} />}

      <button ref={mainButton} type="button" className={cn(buttonStyles.primary, "w-full")} disabled={!purchasable || pending} onClick={add}>
        {label}
      </button>
      {scrolledPast && (
        <section
          aria-label="Quick buy"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(0_0_0/0.08)] lg:hidden"
        >
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{product.title}</p>
              <p className="truncate text-muted-foreground">
                {variant && product.variants.length > 1 && `${variant.title} · `}
                {variant && <Price money={variant.price} />}
                {quantity > 1 && ` × ${quantity}`}
              </p>
            </div>
            <button
              type="button"
              className={buttonStyles.primary}
              disabled={!purchasable || pending}
              onClick={add}
              aria-label={`${label}: ${product.title}${variant && product.variants.length > 1 ? `, ${variant.title}` : ""}`}
            >
              {label}
            </button>
          </div>
        </section>
      )}
      <CartAlert />

      {product.specs.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-border pt-5 text-sm">
          {product.specs.map((s) => (
            <div key={s.label} className="contents">
              <dt className="text-muted-foreground">{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  )
}

/** True once `target` has scrolled above the viewport, so the sticky bar never duplicates a visible button. */
function useScrolledPast(target: RefObject<HTMLElement | null>, disabled: boolean) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const el = target.current
    if (disabled || !el || typeof IntersectionObserver === "undefined") return
    // The root extends far below the viewport, so the only edge that counts is the top one: jumping straight
    // from below the button to the page end (End key, anchors) still registers as scrolling past it.
    const observer = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting), { rootMargin: "0px 0px 100000px 0px" })
    observer.observe(el)
    return () => observer.disconnect()
  }, [target, disabled])
  useEffect(() => {
    // Keep the end of the page and keyboard-focused fields clear of the fixed bar on small screens.
    // shortcut: checked once per toggle, not on resize; fine while the bar only shows below lg.
    if (disabled || !past || !window.matchMedia("(max-width: 1023px)").matches) return
    const root = document.documentElement
    root.style.scrollPaddingBottom = "6rem"
    document.body.style.paddingBottom = "6rem"
    return () => {
      root.style.scrollPaddingBottom = ""
      document.body.style.paddingBottom = ""
    }
  }, [past, disabled])
  return !disabled && past
}
