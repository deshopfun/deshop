import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, Flame, Loader2, Newspaper, Sparkles } from 'lucide-react'
import { useProductUpdateList } from '@/hooks/queries/useProductUpdates'
import { useAIUpdatesDigest } from '@/hooks/queries/useAI'
import { Badge } from '@/components/ui/badge'

function relativeTime(ms: number): string {
  if (!ms) return ''
  const diff = Date.now() - ms
  const sec = Math.round(diff / 1000)
  if (sec < 60) return 'just now'
  const min = Math.round(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d ago`
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const UpdatesRail = () => {
  const query = useProductUpdateList(16)
  const digestQuery = useAIUpdatesDigest(8, true)
  const items = useMemo(() => {
    const list = [...(query.data ?? [])]
    list.sort((a, b) => {
      const aw = a.boost_kind === 'updates' ? a.boost_weight || 0 : 0
      const bw = b.boost_kind === 'updates' ? b.boost_weight || 0 : 0
      if (aw !== bw) return bw - aw
      return (b.published_at || 0) - (a.published_at || 0)
    })
    return list.slice(0, 8)
  }, [query.data])
  const digest = digestQuery.data

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-600 dark:text-orange-400">
            <Flame className="h-3.5 w-3.5" />
            Hot updates
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Product pulse
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {digest?.digest ||
              'Fresh changelog notes from Featured and active listings.'}
          </p>
          {digest?.available ? (
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400">
              <Sparkles className="h-3 w-3" />
              AI digest · {digest.mode}
            </p>
          ) : null}
        </div>
        <Link
          href="/explore"
          className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse market
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {query.isLoading ? (
        <div className="flex h-40 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
          <Newspaper className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-foreground">No updates yet</p>
          <p className="text-xs text-muted-foreground">
            Sellers can publish product updates from the listing editor.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.update_id}>
              <Link
                href={`/products/${item.product_slug}`}
                className="flex h-full flex-col gap-1 rounded-2xl border border-border bg-card px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-sky-500/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <p className="truncate text-xs font-medium text-sky-600 dark:text-sky-400">
                      {item.product_vendor || item.product_title}
                    </p>
                    {item.boost_kind === 'updates' && (item.boost_weight || 0) > 0 ? (
                      <Badge
                        variant="secondary"
                        className="h-5 shrink-0 px-1.5 text-[10px] text-sky-700"
                      >
                        Boosted
                      </Badge>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {relativeTime(item.published_at)}
                  </span>
                </div>
                <p className="line-clamp-1 text-sm font-semibold text-foreground">{item.title}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">{item.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default UpdatesRail
