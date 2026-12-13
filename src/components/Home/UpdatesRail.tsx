import Link from 'next/link'
import { ArrowRight, Flame, Loader2, Newspaper, Sparkles } from 'lucide-react'
import { useProductUpdateList } from '@/hooks/queries/useProductUpdates'
import { useAIUpdatesDigest } from '@/hooks/queries/useAI'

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
  const query = useProductUpdateList(8)
  const digestQuery = useAIUpdatesDigest(8, true)
  const items = query.data ?? []
  const digest = digestQuery.data

  return (
    <section className="flex h-full flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-orange-600 dark:text-orange-400">
            <Flame className="h-3.5 w-3.5" />
            Hot updates
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Product pulse
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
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
          href="/explore?type=Payments"
          className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
        >
          Explore
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex min-h-[280px] flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {query.isLoading ? (
          <div className="flex flex-1 items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <Newspaper className="h-8 w-8 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">No updates yet</p>
            <p className="text-xs text-muted-foreground">
              Sellers can publish product updates from the listing editor.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.update_id}>
                <Link
                  href={`/products/${item.product_slug}`}
                  className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-sky-600 dark:text-sky-400">
                      {item.product_vendor || item.product_title}
                    </p>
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
      </div>
    </section>
  )
}

export default UpdatesRail
