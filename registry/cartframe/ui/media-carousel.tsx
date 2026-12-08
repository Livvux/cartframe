"use client"

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import type { Media } from "@/registry/cartframe/lib/commerce"
import { buttonStyles, focusRing, mediaImage } from "@/registry/cartframe/lib/styles"
import { MediaPlaceholder } from "@/registry/cartframe/ui/product-card"

/** Manual carousel: no auto-rotation, buttons + thumbnails + arrow keys + native swipe, honours reduced motion. */
export function MediaCarousel({
  images,
  label,
  activeUrl,
  className,
}: {
  images: Media[]
  label: string
  /** Jump to this image when it changes, e.g. the selected variant's image. */
  activeUrl?: string
  className?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const count = images.length

  useEffect(() => {
    const root = track.current
    if (!root || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setIndex(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      { root, threshold: 0.6 },
    )
    for (const slide of root.children) io.observe(slide)
    return () => io.disconnect()
  }, [count])

  useEffect(() => {
    const target = images.findIndex((i) => i.url === activeUrl)
    if (target >= 0) go(target)
    // Only react to the requested image changing, not to index updates from scrolling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUrl])

  if (count === 0) return <MediaPlaceholder className={className} />

  function go(next: number) {
    const target = Math.min(count - 1, Math.max(0, next))
    const root = track.current
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    root?.scrollTo({ left: target * root.clientWidth, behavior: reduce ? "auto" : "smooth" })
    setIndex(target)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight") go(index + 1)
    else if (e.key === "ArrowLeft") go(index - 1)
    else return
    e.preventDefault()
  }

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("flex flex-col gap-3", className)}>
      <div
        ref={track}
        role="group"
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label={`${label}, use arrow keys to change image`}
        className={cn(
          "relative flex aspect-(--cf-media-aspect) snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-lg bg-(--cf-media-bg) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          focusRing,
        )}
      >
        {images.map((image, i) => (
          <div
            key={image.url}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            className="size-full shrink-0 snap-center"
          >
            <img src={image.url} alt={image.alt} width={image.width} height={image.height} className={mediaImage} />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="flex items-center justify-between gap-2">
          <button type="button" className={buttonStyles.icon} aria-label="Previous image" disabled={index === 0} onClick={() => go(index - 1)}>
            <span aria-hidden>←</span>
          </button>
          <div className="flex gap-2">
            {images.map((image, i) => (
              <button
                key={image.url}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show image ${i + 1}: ${image.alt}`}
                aria-current={i === index}
                className={cn(
                  "size-12 overflow-hidden rounded-sm border bg-(--cf-media-bg) sm:size-14",
                  i === index ? "border-2 border-foreground" : "border-border opacity-70",
                  focusRing,
                )}
              >
                <img src={image.url} alt="" className="size-full object-contain p-1" />
              </button>
            ))}
          </div>
          <button type="button" className={buttonStyles.icon} aria-label="Next image" disabled={index === count - 1} onClick={() => go(index + 1)}>
            <span aria-hidden>→</span>
          </button>
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        Image {index + 1} of {count}
      </p>
    </section>
  )
}
