import Link from 'next/link'
import { Activity, ArrowRight } from 'lucide-react'
import RecentOrders from '@/components/Home/RecentOrders'
import { Button } from '@/components/ui/button'

/**
 * Marketplace activity feed (not creator livestreams).
 * Kept at /live for existing links; copy matches real behaviour.
 */
const Live = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
            <Activity className="h-3.5 w-3.5" />
            Marketplace activity
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Live activity</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Recent wallet-to-wallet checkouts across Deshop. Creator livestream commerce is not
            available — this page is the public activity feed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-xl">
            <Link href="/blockchain">
              Blockchain explorer
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild className="rounded-xl">
            <Link href="/explore">Explore products</Link>
          </Button>
        </div>
      </div>

      <RecentOrders />
    </div>
  )
}

export default Live
