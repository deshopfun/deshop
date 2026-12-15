import { Badge } from '@/components/ui/badge'
import {
  PAYMENTS_COMPARE_SPEC_LABELS,
  PAYMENTS_PROMOTE_SEEDS,
  PROMOTE_FIELD_GUIDE,
  PRODUCT_TYPE,
} from '@/packages/constants'
import { BookOpen, ListChecks } from 'lucide-react'

type Props = {
  productType: string
}

/** Inline ops checklist when creating a Featured / promote listing. */
export default function PromoteListingGuide({ productType }: Props) {
  const isPayments = productType === PRODUCT_TYPE.PAYMENTS
  const seeds = isPayments ? PAYMENTS_PROMOTE_SEEDS : []

  return (
    <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
      <div className="mb-3 flex items-start gap-2">
        <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
        <div>
          <p className="text-sm font-semibold text-foreground">Featured listing checklist</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Help buyers compare tools. Enable Featured on the listing, fill pricing + official links,
            then publish a Story for SEO. Verify every fee against the live official page. (Paid
            Explore boosts are separate — Manage → Promote.)
          </p>
        </div>
      </div>

      <ul className="mb-3 space-y-1.5">
        {PROMOTE_FIELD_GUIDE.map((row) => (
          <li key={row.field} className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{row.field}:</span> {row.why}
          </li>
        ))}
      </ul>

      {isPayments ? (
        <div className="rounded-lg border border-border bg-card/80 p-3">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <BookOpen className="h-3.5 w-3.5 text-sky-500" />
            Payments wedge — first 5 seeds
          </div>
          <p className="mb-2 text-[11px] text-muted-foreground">
            Keep Specs labels consistent so pages are comparable:{' '}
            {PAYMENTS_COMPARE_SPEC_LABELS.join(' · ')}.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {seeds.map((seed) => (
              <Badge
                key={seed.slugHint}
                variant="outline"
                className="text-[11px] font-normal"
                title={seed.positioning}
              >
                {seed.vendor}
              </Badge>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Suggested order: BTCPay → NOWPayments → Coinbase Commerce → OpenNode → BitPay. Each needs
            plan image, pricing URL, highlights, specs, FAQs, and one Story.
          </p>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Tip: set product type to <span className="font-medium text-foreground">Payments</span> to
          see the first-wave seed list for this GTM wedge.
        </p>
      )}
    </div>
  )
}
