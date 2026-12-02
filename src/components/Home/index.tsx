import AllMarket from '@/components/Home/AllMarket'
import Intro from '@/components/Home/Intro'
import FeaturedRail from '@/components/Home/FeaturedRail'
import CategoryStrip from '@/components/Home/CategoryStrip'
import PromotePath from '@/components/Home/PromotePath'
import StoryRail from '@/components/Home/StoryRail'
import RecentOrders from '@/components/Home/RecentOrders'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const Home = () => {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 sm:gap-10 lg:gap-12">
      <Intro />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <StoryRail />
        </div>
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <RecentOrders />
        </div>
      </div>

      <FeaturedRail />

      <CategoryStrip />

      <PromotePath />

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Browse the market
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Fresh listings across categories — pay wallet to wallet, no custody.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
          >
            Open Explore
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <AllMarket />
      </section>
    </div>
  )
}

export default Home
