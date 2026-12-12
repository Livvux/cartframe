"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import type { Product } from "@/registry/cartframe/lib/commerce"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"
import { ProductCard, type LinkLike } from "@/registry/cartframe/ui/product-card"

/** A native scrolling list. All product links remain reachable by Tab, even before hydration. */
export function RelatedProducts({
  products,
  productHref,
  title = "You may also like",
  linkAs,
  className,
}: {
  products: readonly Product[]
  productHref: (handle: string) => string
  title?: string
  linkAs?: LinkLike
  className?: string
}) {
  const heading = useId()
  const track = useRef<HTMLUListElement>(null)
  const [previous, setPrevious] = useState(false)
  const [next, setNext] = useState(false)

  function measure() {
    const list = track.current
    if (!list) return
    setPrevious(list.scrollLeft > 1)
    setNext(list.scrollWidth - list.clientWidth - list.scrollLeft > 1)
  }

  useEffect(() => {
    const list = track.current
    if (!list || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [products.length])

  if (!products.length) return null

  function move(direction: number) {
    const list = track.current
    if (!list || list.children.length < 2) return
    const [first, second] = list.querySelectorAll("li")
    list.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) })
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const list = track.current
    if (!list || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const links = Array.from(list.querySelectorAll("a"))
    const current = links.findIndex((link) => link === event.target)
    const direction = event.key === "ArrowRight" ? 1 : -1
    if (current >= 0) {
      const target = event.key === "Home" ? 0 : event.key === "End" ? links.length - 1 : current + direction
      links[target]?.focus()
    } else if (event.key === "Home" || event.key === "End") {
      list.scrollTo({ left: event.key === "Home" ? 0 : list.scrollWidth })
    } else {
      move(direction)
    }
  }

  const overflow = products.length > 1 && (previous || next)
  const control = cn(buttonStyles.icon, "rounded-full border border-border aria-disabled:opacity-40")
  return (
    <section aria-labelledby={heading} onKeyDown={onKeyDown} className={cn("@container flex min-w-0 flex-col gap-5", className)}>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 id={heading} className="cf-heading text-2xl wrap-anywhere sm:text-3xl">{title}</h2>
        {overflow && (
          <div className="flex shrink-0 gap-2">
            <button type="button" className={control} aria-label="Previous products" aria-disabled={!previous} onClick={() => previous && move(-1)}>←</button>
            <button type="button" className={control} aria-label="Next products" aria-disabled={!next} onClick={() => next && move(1)}>→</button>
          </div>
        )}
      </div>
      <ul
        ref={track}
        aria-label="Related products"
        onScroll={measure}
        tabIndex={overflow ? 0 : undefined}
        className={cn(
          "flex snap-x snap-mandatory gap-(--cf-gap) overflow-x-auto overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none]",
          focusRing,
        )}
      >
        {products.map((product) => (
          <li
            key={product.id}
            className={cn(
              "min-w-0 shrink-0 basis-4/5 snap-start wrap-anywhere only:max-w-(--cf-card-min)",
              "@sm:basis-[calc((100%-var(--cf-gap))/2)] @2xl:basis-[calc((100%-2*var(--cf-gap))/3)] @4xl:basis-[calc((100%-3*var(--cf-gap))/4)]",
            )}
          >
            <ProductCard product={product} href={productHref(product.handle)} linkAs={linkAs} showStock={product.kind === "physical"} />
          </li>
        ))}
      </ul>
    </section>
  )
}
