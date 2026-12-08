"use client"

import { useId } from "react"
import { cn } from "@/lib/utils"
import { buttonStyles, focusRing } from "@/registry/cartframe/lib/styles"

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantity",
  disabled = false,
  className,
}: {
  value: number
  onChange(next: number): void
  min?: number
  max?: number
  label?: string
  disabled?: boolean
  className?: string
}) {
  const id = useId()
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="inline-flex w-fit items-center rounded-md border border-border">
        <button
          type="button"
          className={buttonStyles.icon}
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={disabled || value <= min}
          onClick={() => onChange(clamp(value - 1))}
        >
          <span aria-hidden>−</span>
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            const n = Number.parseInt(e.target.value, 10)
            if (!Number.isNaN(n)) onChange(clamp(n))
          }}
          className={cn(
            "h-11 w-12 bg-transparent text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
            focusRing,
          )}
        />
        <button
          type="button"
          className={buttonStyles.icon}
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={disabled || value >= max}
          onClick={() => onChange(clamp(value + 1))}
        >
          <span aria-hidden>+</span>
        </button>
      </div>
    </div>
  )
}
