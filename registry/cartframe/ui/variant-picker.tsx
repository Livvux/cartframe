"use client"

import { cn } from "@/lib/utils"
import { optionValueAvailability, type Product } from "@/registry/cartframe/lib/commerce"

/** Native radio groups rendered as pills: arrow keys, labels and form semantics come from the platform. */
export function VariantPicker({
  product,
  selected,
  onChange,
  className,
}: {
  product: Product
  selected: Record<string, string>
  onChange(next: Record<string, string>): void
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {product.options.map((option) => (
        <fieldset key={option.name} className="flex flex-col gap-2">
          <legend className="mb-2 text-sm">
            {option.name}: <span className="font-medium">{selected[option.name]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const state = optionValueAvailability(product, selected, option.name, value)
              const soldOut = state === "out_of_stock" || state === "unavailable"
              const checked = selected[option.name] === value
              return (
                <label
                  key={value}
                  className={cn(
                    "relative inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-5 text-sm transition-colors",
                    "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                    checked ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground",
                    soldOut && !checked && "text-muted-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name={`${product.id}-${option.name}`}
                    value={value}
                    checked={checked}
                    onChange={() => onChange({ ...selected, [option.name]: value })}
                    aria-label={soldOut ? `${value}, ${state === "unavailable" ? "unavailable" : "sold out"}` : undefined}
                    className="sr-only"
                  />
                  <span className={cn(soldOut && "line-through decoration-1")}>{value}</span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
    </div>
  )
}
