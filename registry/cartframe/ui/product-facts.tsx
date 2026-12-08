import { cn } from "@/lib/utils"
import type { Product } from "@/registry/cartframe/lib/commerce"

/** What the buyer receives and where it works, stated before purchase. */
export function ProductFacts({ product, className }: { product: Product; className?: string }) {
  const { contents, compatibility } = product
  if (!contents?.length && !compatibility?.length) return null
  return (
    <div className={cn("flex flex-col gap-5 rounded-lg border border-border p-5 text-sm", className)}>
      {!!contents?.length && (
        <section aria-labelledby={`${product.id}-contents`} className="flex flex-col gap-2">
          <h2 id={`${product.id}-contents`} className="cf-heading text-base">
            What&apos;s included
          </h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-(--cf-highlight)">
            {contents.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}
      {!!compatibility?.length && (
        <section aria-labelledby={`${product.id}-compat`} className="flex flex-col gap-2">
          <h2 id={`${product.id}-compat`} className="cf-heading text-base">
            Compatibility
          </h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {compatibility.map((c) => (
              <div key={c.label} className="contents">
                <dt className="text-muted-foreground">{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  )
}
