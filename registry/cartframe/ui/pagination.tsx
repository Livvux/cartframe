import { cn } from "@/lib/utils"
import { buttonStyles } from "@/registry/cartframe/lib/styles"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

/** Numbered page links; plain links so every page has a shareable URL and works without JavaScript. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
  linkAs: Link = "a",
  className,
}: {
  page: number
  pageCount: number
  hrefFor(page: number): string
  linkAs?: LinkLike
  className?: string
}) {
  if (pageCount <= 1) return null
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)
  const edge = cn(buttonStyles.secondary, "px-4")
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={edge}>
          <span aria-hidden>←</span> Previous
        </Link>
      )}
      <ul className="flex gap-1">
        {pages.map((p) => (
          <li key={p}>
            {p === page ? (
              <span aria-current="page" className="inline-flex size-11 items-center justify-center rounded-md bg-foreground text-sm font-medium text-background">
                <span className="sr-only">Page </span>
                {p}
              </span>
            ) : (
              <Link href={hrefFor(p)} className={cn(buttonStyles.icon, "text-sm")}>
                <span className="sr-only">Page </span>
                {p}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {page < pageCount && (
        <Link href={hrefFor(page + 1)} className={edge}>
          Next <span aria-hidden>→</span>
        </Link>
      )}
    </nav>
  )
}
