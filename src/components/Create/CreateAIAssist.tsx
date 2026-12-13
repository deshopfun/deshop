import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles } from 'lucide-react'
import { PAYMENTS_COMPARE_SPEC_LABELS, PRODUCT_TYPE } from '@/packages/constants'
import {
  useAIListingDraft,
  useAIClassify,
  useAIPricingCheck,
  useAIAbuseScan,
} from '@/hooks/queries/useAI'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import type { ProductFaqType, ProductHighlightType, ProductSpecType } from '@/utils/types'

type DraftApply = {
  title?: string
  slug?: string
  vendor?: string
  productType?: string
  tags?: string
  description?: string
  planImageCaption?: string
  highlights?: ProductHighlightType[]
  specs?: ProductSpecType[]
  faqs?: ProductFaqType[]
}

type Props = {
  productType: string
  isPromote: boolean
  website: string
  title: string
  description: string
  tags: string
  onApply: (draft: DraftApply) => void
  onNotify: (msg: string, severity: 'success' | 'error') => void
}

function withPromoteSpecs(
  specs: ProductSpecType[],
  productType: string,
  isPromote: boolean
): ProductSpecType[] {
  if (!isPromote) return specs
  const wanted =
    productType === PRODUCT_TYPE.PAYMENTS || productType === ''
      ? PAYMENTS_COMPARE_SPEC_LABELS
      : PAYMENTS_COMPARE_SPEC_LABELS
  const have = new Set(specs.map((s) => s.label.trim().toLowerCase()))
  const missing = wanted
    .filter((label) => !have.has(label.toLowerCase()))
    .map((label) => ({ label, value: 'Confirm on the official site' }))
  return [...specs, ...missing]
}

export default function CreateAIAssist({
  productType,
  isPromote,
  website,
  title,
  description,
  tags,
  onApply,
  onNotify,
}: Props) {
  const [brief, setBrief] = useState('')
  const [notes, setNotes] = useState<string[]>([])
  const draft = useAIListingDraft()
  const classify = useAIClassify()
  const pricing = useAIPricingCheck()
  const abuse = useAIAbuseScan()

  const runDraft = async () => {
    if (!brief.trim()) {
      onNotify('Describe the product first', 'error')
      return
    }
    try {
      const data = await draft.mutateAsync({
        brief: brief.trim(),
        product_type: productType,
        is_promote: isPromote,
        website,
      })
      const specs = withPromoteSpecs(data.specs || [], data.product_type || productType, isPromote)
      onApply({
        title: data.title,
        slug: data.slug_hint,
        vendor: data.vendor,
        productType: data.product_type,
        tags: data.tags,
        description: data.body_html,
        planImageCaption: data.plan_caption,
        highlights: data.highlights || [],
        specs,
        faqs: data.faqs || [],
      })
      try {
        const check = await pricing.mutateAsync({
          caption: data.plan_caption,
          body: data.body_html,
          is_promote: isPromote,
          product_type: data.product_type || productType,
        })
        setNotes(check.warnings || [])
      } catch {
        setNotes([])
      }
      if (!data.available) {
        onNotify(data.message || 'AI unavailable — applied a basic draft', 'success')
      } else {
        onNotify('AI draft applied — review before publishing', 'success')
      }
    } catch (e) {
      onNotify(getErrorMessage(e, 'AI draft failed — create flow still works'), 'error')
    }
  }

  const runClassify = async () => {
    if (!brief.trim()) {
      onNotify('Describe the product first', 'error')
      return
    }
    try {
      const data = await classify.mutateAsync({ description: brief.trim() })
      if (data.product_type) {
        onApply({
          productType: data.product_type,
          tags: (data.tags || []).join(','),
        })
      }
      if (!data.available) {
        onNotify(data.message || 'AI classify unavailable', 'error')
      } else {
        onNotify(`Suggested type: ${data.product_type}`, 'success')
      }
    } catch (e) {
      onNotify(getErrorMessage(e, 'Classify failed'), 'error')
    }
  }

  const runAbuse = async () => {
    try {
      const data = await abuse.mutateAsync({
        title: title || brief,
        body: description || brief,
        tags,
        product_type: productType,
      })
      const lines = [...(data.flags || [])]
      if (data.duplicate_slugs?.length) {
        lines.push(`Possible duplicates: ${data.duplicate_slugs.join(', ')}`)
      }
      setNotes(lines.length ? lines : [`Abuse check: ${data.risk || 'low'}`])
      onNotify(
        data.risk === 'high' ? 'Listing looks risky — review before publish' : `Abuse check: ${data.risk}`,
        data.risk === 'high' ? 'error' : 'success'
      )
    } catch (e) {
      onNotify(getErrorMessage(e, 'Abuse check failed — create still works'), 'error')
    }
  }

  const busy = draft.isPending || classify.isPending || pricing.isPending || abuse.isPending

  return (
    <div className="rounded-2xl border border-sky-500/25 bg-sky-500/[0.04] p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">AI listing assist</p>
          <p className="text-xs text-muted-foreground">
            Optional — if AI is down, create still works normally.
          </p>
        </div>
      </div>
      <textarea
        value={brief}
        onChange={(e) => setBrief(e.target.value)}
        rows={3}
        placeholder="e.g. Self-hosted Bitcoin payment processor for merchants who want non-custodial checkout…"
        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none ring-sky-500/20 focus:ring-2"
        disabled={busy}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          className="rounded-xl bg-sky-500 text-white hover:bg-sky-600"
          disabled={busy}
          onClick={() => void runDraft()}
        >
          {draft.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Draft listing
        </Button>
        <Button type="button" variant="outline" className="rounded-xl" disabled={busy} onClick={() => void runClassify()}>
          {classify.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Suggest category
        </Button>
        <Button type="button" variant="outline" className="rounded-xl" disabled={busy} onClick={() => void runAbuse()}>
          {abuse.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Abuse check
        </Button>
      </div>
      {notes.length > 0 ? (
        <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
          {notes.map((n) => (
            <li key={n}>· {n}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
