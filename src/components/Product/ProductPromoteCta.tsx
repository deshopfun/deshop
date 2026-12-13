import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ArrowUpRight, ExternalLink, Tags } from 'lucide-react'
import { recordOutboundClick } from '@/hooks/queries/useProductUpdates'
import { useAIRiskBlurb } from '@/hooks/queries/useAI'

type Props = {
  productId?: number
  website?: string
  pricingUrl?: string
  pricingCaption?: string
  className?: string
  /** Compact single-column stack (sidebar). */
  compact?: boolean
}

/**
 * Outbound CTAs for Featured / promote listings:
 * pricing deep-link first (decision), homepage second (trust).
 */
export default function ProductPromoteCta({
  productId,
  website,
  pricingUrl,
  pricingCaption,
  className,
  compact = false,
}: Props) {
  const risk = useAIRiskBlurb(productId, Boolean(productId))
  const primary = (pricingUrl || website || '').trim()
  const secondary = website?.trim() && website.trim() !== primary ? website.trim() : ''

  if (!primary) return null

  const primaryIsPricing = Boolean(pricingUrl?.trim()) && primary === pricingUrl?.trim()

  const openOutbound = (url: string, kind: 'pricing' | 'website') => {
    if (productId) {
      void recordOutboundClick({ product_id: productId, kind, url })
    }
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const caption =
    risk.data?.blurb ||
    pricingCaption ||
    'Pricing and features change — confirm on the official page before you buy or integrate.'

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Button
        type="button"
        className="h-11 w-full gap-2 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
        onClick={() => openOutbound(primary, primaryIsPricing ? 'pricing' : 'website')}
      >
        {primaryIsPricing ? (
          <>
            <Tags className="h-4 w-4" />
            View pricing / get started
          </>
        ) : (
          <>
            <ExternalLink className="h-4 w-4" />
            Visit official site
          </>
        )}
        <ArrowUpRight className="h-4 w-4 opacity-80" />
      </Button>

      {secondary ? (
        <Button
          type="button"
          variant="outline"
          className={cn('w-full gap-2 rounded-xl', compact ? 'h-10' : 'h-11')}
          onClick={() => openOutbound(secondary, 'website')}
        >
          <ExternalLink className="h-4 w-4" />
          Official website
        </Button>
      ) : null}

      <p className="text-center text-[11px] leading-relaxed text-muted-foreground">{caption}</p>
    </div>
  )
}
