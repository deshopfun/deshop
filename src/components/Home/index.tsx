import AllMarket from '@/components/Home/AllMarket'
import AiAdvisor from '@/components/Home/AiAdvisor'
import UpdatesRail from '@/components/Home/UpdatesRail'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

/**
 * C-end home: only Advisor dialogue, Hot updates, and Products.
 * Seller/marketing rails (Intro, Story, Promote, Category, Recent orders) stay off this page.
 */
const Home = () => {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8 sm:gap-10 lg:gap-12">
      <AiAdvisor />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-4">
          <UpdatesRail />
        </div>
        <section className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Products
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Featured guides and marketplace listings — pick a stack or buy wallet to wallet.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/compare/payments"
                className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                Compare Payments
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline dark:text-sky-400"
              >
                Explore
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <AllMarket />
        </section>
      </div>
    </div>
  )
}

export default Home
