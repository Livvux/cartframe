"use client"

import { useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import type { Media } from "@/registry/cartframe/lib/commerce"
import { focusRing } from "@/registry/cartframe/lib/styles"
import { LinkColumns, type NavigationGroup, type NavigationLink } from "@/registry/cartframe/ui/footer-columns"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

/** In-flow disclosure. The trigger sits immediately before its links in tab order. */
export function MegaMenu({
  trigger,
  groups,
  links = [],
  featured,
  label = "Shop navigation",
  defaultOpen = false,
  linkAs: Link = "a",
  className,
}: {
  trigger: string
  groups: readonly NavigationGroup[]
  links?: readonly NavigationLink[]
  featured?: NavigationLink & { image: Media }
  label?: string
  defaultOpen?: boolean
  linkAs?: LinkLike
  className?: string
}) {
  const nav = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panelId = useId()
  const [expanded, setExpanded] = useState(defaultOpen)
  const hasPanel = !!featured || groups.some((group) => group.links.length)
  const open = expanded && hasPanel
  const close = () => setExpanded(false)

  useEffect(() => {
    if (!open) return
    function dismiss(event: MouseEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) setExpanded(false)
    }
    document.addEventListener("click", dismiss, true)
    return () => document.removeEventListener("click", dismiss, true)
  }, [open])

  if (!hasPanel && !links.length) return null
  return (
    <nav
      ref={nav}
      aria-label={label}
      className={cn("@container w-full bg-background text-foreground wrap-anywhere", className)}
      onBlur={(event) => {
        // Let the click land before collapsing a panel that would move the pressed control.
        const next = event.relatedTarget
        if (next instanceof Element && !event.currentTarget.contains(next) && !next.matches(":active")) close()
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return
        event.stopPropagation()
        close()
        button.current?.focus()
      }}
    >
      <div className="flex flex-wrap items-center gap-x-6 border-b border-border py-1 text-sm font-medium">
        {links.map((link) => (
          <Link key={link.href} href={link.href} onClick={close} className={cn("inline-flex min-h-11 items-center underline-offset-4 hover:underline", focusRing)}>
            {link.label}
          </Link>
        ))}
        {hasPanel && (
          <button
            ref={button}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setExpanded(!open)}
            className={cn("inline-flex min-h-11 cursor-pointer items-center gap-2 underline-offset-4 hover:underline", focusRing)}
          >
            {trigger}
            <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" className={cn("shrink-0 motion-safe:transition-transform", open && "rotate-180")}>
              <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        )}
      </div>
      {hasPanel && (
        <div id={panelId} hidden={!open}>
          <div className="flex flex-col gap-6 border-b border-border py-6 @xl:flex-row">
            <LinkColumns groups={groups} linkAs={Link} onNavigate={close} />
            {featured && (
              <Link href={featured.href} onClick={close} className={cn("group w-full min-w-0 self-start @xl:w-1/3", focusRing)}>
                <div className="aspect-3/2 overflow-hidden rounded-lg bg-(--cf-media-bg)">
                  <img
                    src={featured.image.url}
                    alt={featured.image.alt}
                    width={featured.image.width}
                    height={featured.image.height}
                    loading="lazy"
                    className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <span className="mt-3 flex items-center justify-between gap-3 text-sm font-medium underline-offset-4 group-hover:underline">
                  {featured.label} <span aria-hidden>→</span>
                </span>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
