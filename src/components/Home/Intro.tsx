import { useRouter } from 'next/router'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { CURRENCYS } from '@/packages/constants/currency'
import { useEffect } from 'react'
import { ArrowRight, ShoppingBag, BarChart3, RefreshCw, Package, Layers } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { goCreateProduct } from '@/utils/authRoute'
import { useShallow } from 'zustand/react/shallow'
import Link from 'next/link'
import { useStoryList } from '@/hooks/queries/useStories'
import { DeshopMark } from '@/components/Logo/DeshopMark'

const HIGHLIGHTS = [
  {
    icon: ShoppingBag,
    title: 'List any product',
    description: 'Open source tools, templates, or services — publish a listing in minutes.',
  },
  {
    icon: RefreshCw,
    title: 'Zero trading fees',
    description: 'Trading is completely free. Keep 100% of every sale.',
  },
  {
    icon: Package,
    title: 'Get paid directly',
    description: 'Set one payout wallet. Every sale settles straight to your wallet.',
  },
  {
    icon: Layers,
    title: `${CURRENCYS.length}+ currencies`,
    description: 'Accept payment across multiple chains buyers already use.',
  },
  {
    icon: BarChart3,
    title: 'Track performance',
    description: 'See views, orders, and revenue for every product you list.',
  },
]

const Intro = () => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  const storiesQuery = useStoryList(5)
  const stories = storiesQuery.data || []
  const storiesLoading = storiesQuery.isLoading

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (!storiesQuery.isError) return
    setSnackSeverity('error')
    setSnackMessage('The network error occurred. Please try again later')
    setSnackOpen(true)
  }, [storiesQuery.isError, setSnackSeverity, setSnackMessage, setSnackOpen])

  return (
    <div className="flex w-full flex-col gap-5 py-2 sm:gap-6 sm:py-4 lg:py-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative flex min-h-[260px] flex-col justify-center overflow-hidden bg-gradient-to-br from-sky-700 via-sky-500 to-cyan-400 p-5 text-white sm:min-h-[320px] sm:p-8 md:col-span-7 lg:col-span-8 lg:p-10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.35),transparent_40%)]" />
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-16 -right-10 h-52 w-52 rounded-full bg-white/10" />

            <div className="relative z-10 flex max-w-lg flex-col items-start gap-3 sm:gap-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <DeshopMark className="h-9 w-9 shadow-md ring-1 ring-white/30" />
                <span className="line-clamp-2 text-xs text-white/85 sm:text-sm">
                  Decentralized open source product display and trading platform
                </span>
              </div>

              <h1 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl lg:text-3xl">
                List, sell, and get paid in crypto — instantly.
              </h1>

              <p className="text-sm leading-relaxed text-white/85">
                Publish your product, set your price, and let buyers pay you wallet to wallet. No
                custody, no approval queue, no trading fees — just your product, priced honestly and
                sold directly.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => goCreateProduct(router, isLogin)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#ffffff] px-6 text-sm font-semibold text-[#0369a1] shadow-sm transition-colors hover:bg-[#f0f9ff]"
                >
                  Go to Create Product
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void router.push('/explore')
                  }}
                  className="inline-flex h-11 items-center rounded-lg px-5 text-sm font-semibold text-[#ffffff] transition-colors hover:bg-[#ffffff]/15"
                >
                  Browse products
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col border-t border-border bg-card p-5 sm:p-6 md:col-span-5 md:border-l md:border-t-0 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">Latest Stories</h2>
              <span className="text-xs font-medium text-muted-foreground">Fresh from creators</span>
            </div>

            <div className="max-h-[425px] flex-1 space-y-1 overflow-y-auto pr-1">
              {storiesLoading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex animate-pulse gap-2.5 p-2.5">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-muted" />
                    <div className="min-w-0 flex-1 space-y-2 py-0.5">
                      <div className="h-3 w-4/5 rounded bg-muted" />
                      <div className="h-2.5 w-2/5 rounded bg-muted" />
                    </div>
                  </div>
                ))}

              {!storiesLoading && stories.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                  <p className="text-sm text-muted-foreground">No stories yet.</p>
                  <p className="text-xs text-muted-foreground/80">
                    Stories from creators will show up here once published.
                  </p>
                </div>
              )}

              {!storiesLoading &&
                stories.length > 0 &&
                stories.map((item, index) => (
                  <Link key={index} href={`/story/${item.slug}`} className="block">
                    <div className="group flex cursor-pointer gap-2.5 rounded-lg p-2.5 transition-colors hover:bg-muted/70">
                      <Avatar className="h-9 w-9 shrink-0 border border-border">
                        {item.cover_image ? (
                          <AvatarImage
                            src={GetAbosolutePathByRelative(item.cover_image)}
                            alt={item.title}
                          />
                        ) : null}
                        <AvatarFallback className="bg-sky-500/15 text-xs font-semibold text-sky-600">
                          {item.title ? item.title.charAt(0).toUpperCase() : '?'}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-sky-600">
                          {item.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <span className="truncate">{item.username}</span>
                          <span>·</span>
                          <span className="shrink-0">
                            <time dateTime={new Date(item.create_time).toISOString()}>
                              {new Date(item.create_time).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </time>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 transition-colors hover:border-sky-500/30 hover:bg-sky-500/[0.03]"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Intro
