import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, GitCompareArrows, Loader2, Sparkles, Tags } from 'lucide-react'
import { PAYMENTS_COMPARE_SPEC_LABELS } from '@/packages/constants/promotePlaybook'
import { useProductCompare } from '@/hooks/queries/useProductCompare'
import { useAICompareInsight } from '@/hooks/queries/useAI'
import { Button } from '@/components/ui/button'
import { recordOutboundClick } from '@/hooks/queries/useProductUpdates'
import { toPlainSnippet } from '@/utils/storyTime'
import { cn } from '@/lib/utils'

function specValue(
  specs: { label: string; value: string }[] | null | undefined,
  label: string
): string {
  if (!specs?.length) return '—'
  const hit = specs.find((s) => s.label.toLowerCase() === label.toLowerCase())
  return hit?.value?.trim() || '—'
}

const PaymentsCompare = () => {
  const query = useProductCompare('Payments', 12)
  const products = query.data ?? []
  const insight = useAICompareInsight()

  useEffect(() => {
    if (!query.isSuccess || products.length === 0) return
    insight.mutate(
      {
        product_type: 'Payments',
        slugs: products.map((p) => p.slug),
      },
      {
        // Soft-fail: compare table remains usable without AI insight
        onError: () => undefined,
      }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.isSuccess, products.map((p) => p.slug).join(',')])

  const insightData = insight.data

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
          <GitCompareArrows className="h-3.5 w-3.5" />
          Payments wedge
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Compare crypto payment stacks
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          Side-by-side Featured guides for Model, Custody, Pricing, Assets, and Best for. Deshop
          helps you shortlist — always confirm fees on the official site.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/explore?type=Payments">
              Browse Payments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-xl">
            <Link href="/#advisor">Ask the advisor</Link>
          </Button>
        </div>
      </header>

      {insight.isPending ? (
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Generating AI compare insight…
        </div>
      ) : insightData ? (
        <section className="rounded-2xl border border-sky-500/20 bg-sky-500/[0.04] p-5">
          <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI insight · {insightData.mode}
          </div>
          <p className="text-sm leading-relaxed text-foreground">{insightData.summary}</p>
          {insightData.verdict ? (
            <p className="mt-2 text-sm font-medium text-foreground">{insightData.verdict}</p>
          ) : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Best for
              </p>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {(insightData.best_for || []).map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Watch outs
              </p>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                {(insightData.watch_outs || []).map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {query.isLoading ? (
        <div className="flex min-h-[240px] items-center justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm font-medium text-foreground">No Featured Payments guides yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Publish a promote listing with Specs to appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="min-w-[860px] w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="sticky left-0 z-10 bg-muted/40 px-4 py-3 font-semibold text-foreground">
                  Spec
                </th>
                {products.map((p) => (
                  <th key={p.product_id} className="min-w-[180px] px-4 py-3 align-bottom">
                    <Link
                      href={`/products/${p.slug}`}
                      className="font-semibold text-foreground hover:text-sky-600 dark:hover:text-sky-400"
                    >
                      {p.vendor || p.title}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs font-normal text-muted-foreground">
                      {toPlainSnippet(p.body_html).slice(0, 90) || p.title}
                    </p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PAYMENTS_COMPARE_SPEC_LABELS.map((label) => (
                <tr key={label} className="border-b border-border/80">
                  <th className="sticky left-0 z-10 bg-card px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {label}
                  </th>
                  {products.map((p) => (
                    <td key={`${p.product_id}-${label}`} className="px-4 py-3 text-foreground">
                      {specValue(p.specs, label)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th className="sticky left-0 z-10 bg-card px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Next step
                </th>
                {products.map((p) => {
                  const pricing = (p.plan_image_website || '').trim()
                  const website = (p.website || '').trim()
                  const primary = pricing || website
                  const kind = pricing ? 'pricing' : 'website'
                  return (
                    <td key={`${p.product_id}-cta`} className="px-4 py-3">
                      <div className="flex flex-col gap-2">
                        <Button asChild size="sm" className="h-9 justify-start gap-1.5 rounded-lg">
                          <Link href={`/products/${p.slug}`}>
                            Open guide
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                        {primary ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={cn('h-9 justify-start gap-1.5 rounded-lg')}
                            onClick={() => {
                              void recordOutboundClick({
                                product_id: p.product_id,
                                kind,
                                url: primary,
                              })
                              window.open(primary, '_blank', 'noopener,noreferrer')
                            }}
                          >
                            <Tags className="h-3.5 w-3.5" />
                            {pricing ? 'Pricing' : 'Website'}
                            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default PaymentsCompare
