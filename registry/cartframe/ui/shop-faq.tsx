import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { focusRing } from "@/registry/cartframe/lib/styles"

/** Independent native disclosures keep multiple answers open, even without JavaScript. */
export function ShopFaq({
  items,
  title = "Frequently asked questions",
  className,
}: {
  items: readonly { question: string; answer: ReactNode }[]
  title?: string
  className?: string
}) {
  if (!items.length) return null
  return (
    <section className={cn("@container min-w-0 wrap-anywhere", className)}>
      <div className="grid gap-6 @2xl:grid-cols-[1fr_2fr] @2xl:gap-12">
        <h2 className="cf-heading text-2xl text-balance @lg:text-3xl">{title}</h2>
        <div className="divide-y divide-border border-y border-border">
          {items.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary
                className={cn(
                  "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden",
                  focusRing,
                )}
              >
                {question}
                <span aria-hidden className="relative size-4 shrink-0">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                  <span className="absolute inset-x-0 top-1/2 h-px rotate-90 bg-current group-open:rotate-0 motion-safe:transition-transform" />
                </span>
              </summary>
              <div className="max-w-prose pb-5 text-pretty text-muted-foreground [&_a]:underline [&_a]:underline-offset-4">
                {answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
