import { cn } from "@/lib/utils"
import type { Product } from "@/registry/cartframe/lib/commerce"
import { focusRing } from "@/registry/cartframe/lib/styles"

/** Native disclosures: keyboard, find-in-page and no-JS support come from <details>. */
export function ProductAccordions({ details, className }: { details: NonNullable<Product["details"]>; className?: string }) {
  if (!details.length) return null
  return (
    <div className={cn("divide-y divide-border border-y border-border", className)}>
      {details.map((d) => (
        <details key={d.title} className="group">
          <summary
            className={cn(
              "flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden",
              focusRing,
            )}
          >
            {d.title}
            <span aria-hidden className="text-lg leading-none transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="pb-4 text-sm text-muted-foreground">{d.body}</p>
        </details>
      ))}
    </div>
  )
}
