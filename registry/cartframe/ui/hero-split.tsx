import { cn } from "@/lib/utils"
import type { Product } from "@/registry/cartframe/lib/commerce"
import { buttonStyles, mediaImage } from "@/registry/cartframe/lib/styles"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

export type HeroFeature = { eyebrow: string; heading: string; body: string; cta: string }

export type HeroProps = {
  feature: HeroFeature
  product: Product
  href: string
  secondaryHref?: string
  linkAs?: LinkLike
  className?: string
  titleId?: string
  /** Use h2 when the hero is not the page's main heading. */
  titleAs?: "h1" | "h2"
}

export function HeroSplit({ feature, product, href, secondaryHref, linkAs: Link = "a", className, titleId = "cf-hero-title", titleAs: Title = "h1" }: HeroProps) {
  const image = product.images[0]
  return (
    <section aria-labelledby={titleId} className={cn("grid items-center gap-(--cf-gap) md:grid-cols-2", className)}>
      <div className="relative aspect-(--cf-media-aspect) overflow-hidden rounded-lg bg-(--cf-media-bg) md:order-2">
        {image && <img src={image.url} alt={image.alt} width={image.width} height={image.height} className={mediaImage} />}
      </div>
      <div className="flex flex-col items-start gap-5">
        <p className="text-sm font-medium text-(--cf-highlight)">{feature.eyebrow}</p>
        <Title id={titleId} className="cf-heading text-4xl text-balance sm:text-5xl lg:text-6xl">
          {feature.heading}
        </Title>
        <p className="max-w-md text-lg text-pretty text-muted-foreground">{feature.body}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={href} className={buttonStyles.primary}>
            {feature.cta}
          </Link>
          {secondaryHref && (
            <Link href={secondaryHref} className={buttonStyles.secondary}>
              Browse the catalog
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
