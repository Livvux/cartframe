"use client"

import { useId, useRef, useState, type KeyboardEvent, type TouchEvent } from "react"
import { cn } from "@/lib/utils"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"
import { HeroCampaign, type Campaign } from "@/registry/cartframe/ui/hero-campaign"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

/** Manual only. Mounting just the current hero keeps inactive calls to action out of the tab order. */
export function CampaignSlider({
  slides,
  linkAs,
  titleAs = "h2",
  label = "Campaigns",
  className,
}: {
  slides: readonly { campaign: Campaign; href?: string }[]
  linkAs?: LinkLike
  titleAs?: "h1" | "h2"
  label?: string
  className?: string
}) {
  const heading = useId()
  const start = useRef<{ clientX: number; clientY: number } | null>(null)
  const [selected, setSelected] = useState(0)
  const count = slides.length
  if (!count) return null
  const index = Math.min(selected, count - 1)
  const { campaign, href } = slides[index]

  const hero = <HeroCampaign campaign={campaign} href={href} linkAs={linkAs} titleId={heading} titleAs={titleAs} />
  if (count === 1) return <div className={className}>{hero}</div>

  function move(direction: number) {
    setSelected((index + direction + count) % count)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === "ArrowRight") move(1)
    else if (event.key === "ArrowLeft") move(-1)
    else if (event.key === "Home") setSelected(0)
    else if (event.key === "End") setSelected(count - 1)
    else return
    event.preventDefault()
  }

  function onTouchEnd(event: TouchEvent) {
    const origin = start.current
    start.current = null
    if (!origin) return
    const end = event.changedTouches[0]
    const dx = end.clientX - origin.clientX
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(end.clientY - origin.clientY)) move(dx < 0 ? 1 : -1)
  }

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn("min-w-0", focusRing, className)}
    >
      <div
        className="touch-pan-y touch-pinch-zoom"
        onTouchStart={(event) => { start.current = event.touches.length === 1 ? event.touches[0] : null }}
        onTouchCancel={() => { start.current = null }}
        onTouchEnd={onTouchEnd}
      >
        {hero}
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button type="button" className={buttonStyles.icon} aria-label="Previous campaign" onClick={() => move(-1)}>←</button>
        <div aria-hidden className="h-0.5 flex-1 bg-border">
          <div className="h-full bg-foreground motion-safe:transition-[width]" style={{ width: `${((index + 1) / count) * 100}%` }} />
        </div>
        <span aria-live="polite" aria-atomic="true" className="text-sm tabular-nums">
          <span className="sr-only">Campaign </span>{index + 1} / {count}<span className="sr-only">, {campaign.heading}</span>
        </span>
        <button type="button" className={buttonStyles.icon} aria-label="Next campaign" onClick={() => move(1)}>→</button>
      </div>
    </section>
  )
}
