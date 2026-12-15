import { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2 } from 'lucide-react'
import { useProductListInfinite } from '@/hooks/queries/useProductList'
import HomeProductCard from '@/components/Home/HomeProductCard'
import { productTypesForCategoryId } from '@/packages/constants'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  subtitle: string
  aisleId?: string
  /** When set, fetch these leaf types instead of an aisle */
  productTypes?: string[]
  href: string
  tone?: 'default' | 'ink' | 'sand'
  limit?: number
  /** Prefer Home Shelf Pin boosts (kind=home) in ranking */
  preferHomeBoost?: boolean
}

const toneClass: Record<NonNullable<Props['tone']>, string> = {
  default: 'bg-transparent',
  ink: 'rounded-3xl bg-[#0c1c24] px-4 py-6 text-white sm:px-6 sm:py-8',
  sand: 'rounded-3xl bg-[#f3efe6] px-4 py-6 text-[#1a1a1a] sm:px-6 sm:py-8 dark:bg-[#1e2420] dark:text-foreground',
}

/** Amazon/Xiaomi product shelf — one job per section. */
const HomeShelf = ({
  title,
  subtitle,
  aisleId,
  productTypes,
  href,
  tone = 'default',
  limit = 8,
  preferHomeBoost = false,
}: Props) => {
  const types =
    productTypes ?? (aisleId ? productTypesForCategoryId(aisleId) : [])
  const csv = types.join(',')
  const query = useProductListInfinite({
    productTypes: csv || undefined,
    productType: types.length === 1 ? types[0] : undefined,
    key: `home-shelf:${aisleId || csv || 'all'}${preferHomeBoost ? ':home' : ''}`,
  })
  const items = useMemo(() => {
    const flat = query.data?.pages.flatMap((p) => p) ?? []
    const score = (item: (typeof flat)[number]) => {
      let s = item.is_promote === 'true' ? 2 : 0
      const w = item.boost_weight || 0
      if (w > 0) s += Math.min(w, 100)
      // Aisle boosts get an extra push on category shelves.
      if (aisleId && item.boost_kind === 'aisle') s += 25
      if (preferHomeBoost && item.boost_kind === 'home') s += 50
      return s
    }
    return [...flat]
      .sort((a, b) => {
        const diff = score(b) - score(a)
        if (diff !== 0) return diff
        return Number(b.create_time || 0) - Number(a.create_time || 0)
      })
      .slice(0, limit)
  }, [query.data, aisleId, limit, preferHomeBoost])
  const ink = tone === 'ink'

  return (
    <section className={cn('flex flex-col gap-5', toneClass[tone])}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2
            className={cn(
              'text-xl font-bold tracking-tight sm:text-2xl',
              ink ? 'text-white' : 'text-foreground'
            )}
          >
            {title}
          </h2>
          <p className={cn('mt-1 max-w-2xl text-sm', ink ? 'text-white/65' : 'text-muted-foreground')}>
            {subtitle}
          </p>
        </div>
        <Link
          href={href}
          className={cn(
            'inline-flex items-center gap-1 text-sm font-medium hover:underline',
            ink ? 'text-sky-300' : 'text-sky-700 dark:text-sky-400'
          )}
        >
          See all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {query.isLoading ? (
        <div className="flex min-h-[180px] items-center justify-center">
          <Loader2 className={cn('h-6 w-6 animate-spin', ink ? 'text-white/50' : 'text-muted-foreground')} />
        </div>
      ) : items.length === 0 ? (
        <p className={cn('text-sm', ink ? 'text-white/50' : 'text-muted-foreground')}>
          Nothing here yet — be the first to list.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-4">
          {items.map((item, i) => (
            <HomeProductCard key={item.product_id} product={item} priority={i < 2} />
          ))}
        </div>
      )}
    </section>
  )
}

export default HomeShelf
