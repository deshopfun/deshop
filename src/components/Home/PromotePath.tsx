import { useRouter } from 'next/router'
import { ArrowRight, FilePenLine, PackagePlus, Rocket } from 'lucide-react'
import { goCreateProduct } from '@/utils/authRoute'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import Link from 'next/link'

const STEPS = [
  {
    icon: PackagePlus,
    title: 'List your product',
    body: 'Add images, pricing, and variants. Publish in minutes — buyers pay you wallet to wallet.',
  },
  {
    icon: FilePenLine,
    title: 'Tell the story',
    body: 'A product story turns a listing into a campaign: cover, highlights, FAQ, and shareable SEO page.',
  },
  {
    icon: Rocket,
    title: 'Boost in Explore',
    body: 'Earn or buy credits, then activate a time-boxed Explore / aisle boost — paid placement, separate from Featured guides.',
  },
]

const PromotePath = () => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  return (
    <section className="relative overflow-hidden rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 via-card to-card p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-sky-500/10 blur-2xl" />
      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
              Grow on Deshop
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Three steps to get your product discovered
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Listings alone are quiet. Pair a sharp product page with a story, then use Promote
              credits to boost Discoverability in Explore — without platform commission.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => goCreateProduct(router, isLogin)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
            >
              Start selling
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href="/manage/promote"
              className="inline-flex h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Open Promote
            </Link>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-border/80 bg-card/80 p-4 backdrop-blur-sm transition-colors hover:border-sky-500/30"
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Step {index + 1}
                  </span>
                </div>
                <p className="text-sm font-semibold text-foreground">{step.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default PromotePath
