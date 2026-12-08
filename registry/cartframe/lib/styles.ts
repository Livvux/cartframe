// Shared class strings; every value resolves to theme tokens so looks can restyle without forking markup.
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export const buttonStyles = {
  primary: `inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`,
  secondary: `inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`,
  icon: `inline-flex size-11 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 ${focusRing}`,
}

export const mediaPlate = "relative overflow-hidden rounded-lg bg-(--cf-media-bg) aspect-(--cf-media-aspect)"
export const mediaImage = "size-full p-(--cf-media-pad) [object-fit:var(--cf-media-fit)]"

export const container = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
