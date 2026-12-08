import { cn } from "@/lib/utils"
import type { Campaign } from "@/registry/cartframe/lib/commerce"
import type { LinkLike } from "@/registry/cartframe/ui/product-card"

export type { Campaign }

/** Full-bleed photo with a bottom scrim so white text stays legible on any image. */
export function HeroCampaign({
  campaign,
  href,
  linkAs: Link = "a",
  titleId = "cf-campaign-title",
  titleAs: Title = "h1",
  className,
}: {
  campaign: Campaign
  href?: string
  linkAs?: LinkLike
  titleId?: string
  titleAs?: "h1" | "h2"
  className?: string
}) {
  const { image } = campaign
  return (
    <section aria-labelledby={titleId} className={cn("relative isolate flex min-h-[28rem] items-end overflow-hidden bg-neutral-900 sm:min-h-[36rem]", className)}>
      <img src={image.url} alt={image.alt} width={image.width} height={image.height} className="absolute inset-0 -z-10 size-full object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/30 to-transparent" />
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-4 px-4 pt-24 pb-10 text-white sm:px-6 sm:pb-14 lg:px-8">
        {campaign.eyebrow && <p className="text-sm font-medium tracking-wide uppercase">{campaign.eyebrow}</p>}
        <Title id={titleId} className="cf-heading max-w-2xl text-4xl text-balance sm:text-6xl">
          {campaign.heading}
        </Title>
        {campaign.body && <p className="max-w-lg text-lg text-pretty text-white/90">{campaign.body}</p>}
        {href && campaign.cta && (
          <Link
            href={href}
            className={cn(
              "mt-2 inline-flex min-h-11 items-center rounded-md bg-white px-6 text-sm font-medium text-neutral-950 transition-opacity hover:opacity-90",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            )}
          >
            {campaign.cta}
          </Link>
        )}
      </div>
    </section>
  )
}
