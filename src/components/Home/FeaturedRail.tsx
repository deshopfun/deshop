import Link from 'next/link'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { useHomeShowcase } from '@/hooks/queries/useProductList'
import HomeProductCard from '@/components/Home/HomeProductCard'
import { goCreateProduct } from '@/utils/authRoute'
import { useRouter } from 'next/router'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

const FeaturedRail = () => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )
  const showcaseQuery = useHomeShowcase(8)
  const items = showcaseQuery.data?.items ?? []
  const mode = showcaseQuery.data?.mode ?? 'latest'

  if (showcaseQuery.isLoading) {
    return (
      <section className="flex min-h-[220px] items-center justify-center rounded-2xl border border-border bg-card">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </section>
    )
  }

  if (items.length === 0) return null

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            <Sparkles className="h-3 w-3" />
            {mode === 'featured' ? 'Featured listings' : 'Fresh on the market'}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            {mode === 'featured' ? 'Featured guides from creators' : 'Latest products'}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {mode === 'featured'
              ? 'Editorial Featured / Guides listings for comparison shopping — not paid Promote ads.'
              : 'New listings from the marketplace. Mark a listing Featured to appear in Guides.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => goCreateProduct(router, isLogin)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 text-sm font-medium text-sky-700 transition-colors hover:bg-sky-500/15 dark:text-sky-300"
          >
            List a Featured guide
          </button>
          <Link
            href="/explore"
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Browse all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-4">
        {items.map((item, index) => (
          <HomeProductCard
            key={item.product_id}
            product={item}
            priority={index < 2}
          />
        ))}
      </div>
    </section>
  )
}

export default FeaturedRail
