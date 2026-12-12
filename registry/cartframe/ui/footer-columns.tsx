import { cn } from "@/lib/utils"
import { focusRing } from "@/registry/cartframe/lib/styles"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

export type NavigationLink = { label: string; href: string }
export type NavigationGroup = { title: string; links: readonly NavigationLink[] }

/** Shared link lists for a store's footer and menu. */
export function LinkColumns({
  groups,
  linkAs: Link = "a",
  onNavigate,
}: {
  groups: readonly NavigationGroup[]
  linkAs?: LinkLike
  onNavigate?: () => void
}) {
  const visible = groups.filter((group) => group.links.length)
  if (!visible.length) return null
  return (
    <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-6 text-sm wrap-anywhere">
      {visible.map(({ title, links }) => (
        <div key={title}>
          <p className="mb-2 font-semibold">{title}</p>
          <ul aria-label={title}>
            {links.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={cn("inline-flex min-h-11 items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline", focusRing)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** Place inside the store's existing footer landmark. */
export function FooterColumns({
  groups,
  brand,
  note,
  label = "Footer links",
  linkAs: Link = "a",
  className,
}: {
  groups: readonly NavigationGroup[]
  brand?: NavigationLink
  note?: string
  label?: string
  linkAs?: LinkLike
  className?: string
}) {
  if (!brand && !groups.some((group) => group.links.length)) return null
  return (
    <nav aria-label={label} className={cn("@container w-full border-t border-border bg-background py-8 text-foreground", className)}>
      <div className="flex flex-col gap-8 wrap-anywhere @2xl:flex-row">
        {(brand || note) && (
          <div className="@2xl:w-1/4">
            {brand && (
              <Link href={brand.href} className={cn("cf-heading inline-flex min-h-11 items-center text-3xl", focusRing)}>
                {brand.label}
              </Link>
            )}
            {note && <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{note}</p>}
          </div>
        )}
        <LinkColumns groups={groups} linkAs={Link} />
      </div>
    </nav>
  )
}
