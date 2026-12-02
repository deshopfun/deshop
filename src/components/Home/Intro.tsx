import { useRouter } from 'next/router'
import { useUserPresistStore } from '@/lib'
import { CURRENCYS } from '@/packages/constants/currency'
import { useMemo } from 'react'
import {
  ArrowRight,
  BarChart3,
  Layers,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'
import { goCreateProduct } from '@/utils/authRoute'
import { useShallow } from 'zustand/react/shallow'
import { useHomeStat } from '@/hooks/queries/useHomeStat'
import { DeshopMark } from '@/components/Logo/DeshopMark'

const HIGHLIGHTS = [
  {
    icon: ShoppingBag,
    title: 'List any product',
    description: 'Tools, templates, services — publish a listing buyers can pay for in crypto.',
  },
  {
    icon: RefreshCw,
    title: 'Zero trading fees',
    description: 'Keep 100% of every sale. No marketplace cut on trades.',
  },
  {
    icon: Package,
    title: 'Paid to your wallet',
    description: 'Set one payout address. Settlements go straight to you — no custody.',
  },
  {
    icon: Layers,
    title: `${CURRENCYS.length}+ currencies`,
    description: 'Accept the chains and tokens your buyers already use.',
  },
  {
    icon: BarChart3,
    title: 'Prove traction',
    description: 'Stories + Featured placement help buyers see social proof and find you faster.',
  },
]

const formatStat = (value?: number | string | null) => {
  if (value === undefined || value === null || value === '') return '—'
  const n = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(n)) return String(value)
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

const Intro = () => {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )
  const homeStatQuery = useHomeStat()

  const stats = useMemo(() => {
    const data = homeStatQuery.data
    const currencyCode =
      CURRENCYS.find((c) => c.name === data?.currency)?.code || data?.currency || ''
    return [
      { label: 'Listings', value: formatStat(data?.product_number) },
      { label: 'Orders', value: formatStat(data?.order_number) },
      {
        label: 'Volume',
        value:
          data?.trading_volume != null && data.trading_volume !== ''
            ? `${currencyCode}${formatStat(data.trading_volume)}`
            : '—',
      },
      { label: 'On-chain txs', value: formatStat(data?.transaction_number) },
    ]
  }, [homeStatQuery.data])

  return (
    <div className="flex w-full flex-col gap-5 py-2 sm:gap-6 sm:py-4 lg:py-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-gradient-to-br from-sky-800 via-sky-500 to-cyan-400 p-5 text-white sm:min-h-[320px] sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.22),transparent_42%),radial-gradient(circle_at_bottom_right,rgba(8,47,73,0.35),transparent_45%)]" />
          <div className="pointer-events-none absolute -left-16 top-10 h-56 w-56 animate-[pulse_6s_ease-in-out_infinite] rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-cyan-200/20" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="flex max-w-2xl flex-col items-start gap-4 lg:col-span-8">
              <div className="flex min-w-0 items-center gap-3">
                <DeshopMark className="h-11 w-11 shadow-md ring-1 ring-white/30 sm:h-12 sm:w-12" />
                <div className="min-w-0">
                  <p className="text-lg font-extrabold tracking-tight sm:text-xl">Deshop</p>
                  <p className="text-xs text-white/80 sm:text-sm">
                    Crypto marketplace · wallet-to-wallet checkout
                  </p>
                </div>
              </div>

              <h1 className="text-2xl font-extrabold leading-[1.15] tracking-tight sm:text-3xl lg:text-4xl">
                Get your product in front of crypto buyers.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-white/88 sm:text-[15px]">
                List once, promote with a Story, and go Featured for home-shelf visibility. Buyers
                pay you directly — no custody, no trading fees, no middleman holding funds.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => goCreateProduct(router, isLogin)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-sky-700 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:bg-sky-50"
                >
                  Start selling
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void router.push('/explore')
                  }}
                  className="inline-flex h-11 items-center rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  Browse products
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:col-span-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-sm"
                >
                  <p className="text-[11px] font-medium uppercase tracking-wide text-white/70">
                    {stat.label}
                  </p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums tracking-tight sm:text-xl">
                    {homeStatQuery.isLoading ? '…' : stat.value}
                  </p>
                </div>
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
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-500/30 hover:bg-sky-500/[0.03] hover:shadow-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-300">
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
