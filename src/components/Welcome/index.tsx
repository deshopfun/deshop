import { useRouter } from 'next/router'
import { useEffect, useMemo, useState } from 'react'
import { useUserPresistStore } from '@/lib'
import { goCreateProduct, goLogin } from '@/utils/authRoute'
import { HOME_CATEGORY_STRIP_IDS, findCategoryById } from '@/packages/constants'
import { CHAINNAMES } from '@/packages/constants/blockchain'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '@/components/ui/button'
import ThemeCycleButton from '@/components/Theme/ThemeCycleButton'
import { DeshopMark } from '@/components/Logo/DeshopMark'
import { cn } from '@/lib/utils'
import {
  ArrowRight,
  Check,
  CreditCard,
  Package,
  ShoppingBag,
  Store,
  Wallet,
} from 'lucide-react'

interface DeshopWelcomeProps {
  className?: string
}

type Role = 'buyer' | 'seller'

interface Step {
  title: string
  body: string
  hint?: string
}

interface FaqItem {
  question: string
  answer: string
}

const BUYER_STEPS: Step[] = [
  {
    title: 'Browse without a wallet',
    body: 'Explore gift cards, top-ups, subscriptions, and Featured guides. Looking around needs no account.',
    hint: 'Featured listings compare plans — they hide checkout until you open the official pricing path.',
  },
  {
    title: 'Sign in only to buy',
    body: 'Email login unlocks cart and checkout. Pick a variant and quantity — still no wallet until you pay.',
  },
  {
    title: 'Pay the seller on-chain',
    body: 'Send crypto to the payout address on the payment page. Match chain, coin, and amount carefully.',
  },
  {
    title: 'Get digital delivery',
    body: 'After the seller confirms payment, they complete the order. Codes or files appear on the order — no shipping step.',
  },
]

const SELLER_STEPS: Step[] = [
  {
    title: 'Create with email',
    body: 'Open Manage and start a listing — no wallet required to draft products, stories, or FAQs.',
  },
  {
    title: 'Variants, delivery, go Active',
    body: 'Add prices and stock, choose digital delivery (codes or files), then switch the listing to Active.',
  },
  {
    title: 'Bind payout wallets',
    body: 'In Manage → Wallets, add addresses per chain and enable coins. Checkout only shows what you enabled.',
  },
  {
    title: 'Confirm payment & complete',
    body: 'When a buyer pays, confirm funds, then complete the digital order. Optional: coupons, Story, and Promote boosts.',
  },
]

const ORDER_MILESTONES: Step[] = [
  {
    title: 'Checkout',
    body: 'Buyer places the order (optional coupon). Inventory is reserved; payment address is shown.',
  },
  {
    title: 'On-chain payment',
    body: 'Buyer sends crypto within the window. Seller confirms when the transfer is detected.',
  },
  {
    title: 'Digital complete',
    body: 'Seller finishes delivery. Buyer sees codes/files on the order and can leave a rating.',
  },
]

const BUYER_FAQS: FaqItem[] = [
  {
    question: 'Do I need a crypto wallet to sign up?',
    answer:
      'No. Email is enough to browse with an account and fill a cart. You only need a wallet when you pay.',
  },
  {
    question: 'What is a Featured listing?',
    answer:
      'Featured / Guides products are comparison pages — pricing charts and official links — not a normal “buy this SKU” checkout. Regular Active listings show price and cart.',
  },
  {
    question: 'What happens after I send payment?',
    answer:
      'The seller confirms the transfer, then delivers codes or files on the order. Confirm receipt when you have what you need, then you can rate the listing.',
  },
  {
    question: 'Can I use a coupon?',
    answer:
      'If the seller published a code, enter it at checkout. It applies to that seller’s cart (store-wide or a specific product).',
  },
  {
    question: 'Any wallet safety tips?',
    answer:
      'Check chain, coin, amount, and address on the payment page before sending. For a large first buy, send a small test first. Never share your seed phrase.',
  },
]

const SELLER_FAQS: FaqItem[] = [
  {
    question: 'Do listings need platform review?',
    answer:
      'No. You control Draft, Active, and Archived. Finish variants and delivery setup before switching to Active.',
  },
  {
    question: 'Featured vs normal product?',
    answer:
      'Turn on Featured for Guides-style comparison listings (hides buyer checkout). Leave it off for sellable digital SKUs with crypto checkout.',
  },
  {
    question: 'How do payout wallets work?',
    answer:
      'Bind addresses once per chain in Manage → Wallets and choose accepted coins. All Active listings share those wallets — no per-product address.',
  },
  {
    question: 'What is Promote?',
    answer:
      'Optional credits for Explore / aisle / Home / Story / Updates placement. Separate from Featured. Coupons live under Manage → Promote too.',
  },
  {
    question: 'What does DeShop charge?',
    answer:
      'Trading settles wallet to wallet. See Fees in the footer for listing or placement fees before you publish paid boosts.',
  },
]

const FEATURED_CATEGORIES = HOME_CATEGORY_STRIP_IDS.map((id) => findCategoryById(id)).filter(
  Boolean
) as { id: string; label: string }[]

const SUPPORTED_CHAINS = Object.values(CHAINNAMES)

export default function DeshopWelcome({ className = '' }: DeshopWelcomeProps) {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  const roleFromQuery =
    typeof router.query.role === 'string' && router.query.role === 'seller'
      ? 'seller'
      : 'buyer'
  const [role, setRole] = useState<Role>(roleFromQuery)
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    if (!router.isReady) return
    setRole(roleFromQuery)
    setStepIndex(0)
  }, [router.isReady, roleFromQuery])

  const steps = role === 'buyer' ? BUYER_STEPS : SELLER_STEPS
  const activeStep = steps[Math.min(stepIndex, steps.length - 1)]

  const setRoleAndUrl = (next: Role) => {
    setRole(next)
    setStepIndex(0)
    void router.replace(
      { pathname: '/welcome', query: next === 'seller' ? { role: 'seller' } : {} },
      undefined,
      { shallow: true }
    )
  }

  return (
    <div className={cn('relative min-h-screen bg-background text-foreground antialiased', className)}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.12),transparent_50%),linear-gradient(180deg,hsl(var(--card)),transparent_40%)]" />

      <header className="relative border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 md:px-10">
          <button
            type="button"
            onClick={() => {
              void router.push('/')
            }}
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          >
            <DeshopMark className="h-9 w-9" />
            <span className="text-lg font-extrabold tracking-[0.04em] text-sky-500">DESHOP</span>
          </button>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            <a href="#guide" className="transition hover:text-foreground">
              Guide
            </a>
            <a href="#orders" className="transition hover:text-foreground">
              Orders
            </a>
            <a href="#why" className="transition hover:text-foreground">
              Why DeShop
            </a>
            <a href="#faq" className="transition hover:text-foreground">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeCycleButton className="h-10 w-10" />
            {isLogin ? (
              <Button
                className="h-10 rounded-xl bg-sky-500 px-4 font-semibold text-white hover:bg-sky-600"
                onClick={() => {
                  void router.push('/')
                }}
              >
                Go to market
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="hidden h-10 rounded-xl px-4 sm:inline-flex"
                  onClick={() => {
                    void router.push('/login')
                  }}
                >
                  Log in
                </Button>
                <Button
                  className="h-10 rounded-xl bg-sky-500 px-4 font-semibold text-white hover:bg-sky-600"
                  onClick={() => {
                    void router.push('/register')
                  }}
                >
                  Sign up free
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="relative mx-auto max-w-6xl px-6 pb-8 pt-14 md:px-10 md:pb-10 md:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
          How DeShop works
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
          Buy and sell digital goods.
          <span className="mt-1 block text-sky-600 dark:text-sky-400">Settle wallet to wallet.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Non-custodial checkout for gift cards, game top-ups, subscriptions, and more. Email gets
          you in; crypto only appears when you pay or get paid. Pick a path below — about a minute
          to learn the flow.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button
            className="h-11 rounded-xl bg-sky-500 px-6 font-semibold text-white hover:bg-sky-600"
            onClick={() => {
              void router.push('/explore')
            }}
          >
            Browse products
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-xl px-6 font-semibold"
            onClick={() => goCreateProduct(router, isLogin)}
          >
            Start selling
          </Button>
          <a
            href="#guide"
            className="inline-flex h-11 items-center gap-1.5 px-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            Jump to guide
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <section className="relative border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-8 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Shop by aisle
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  void router.push(`/explore?type=${encodeURIComponent(cat.id)}`)
                }}
                className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm text-muted-foreground transition hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-sky-400"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="guide" className="relative border-t border-border scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Interactive guide</h2>
              <p className="mt-3 max-w-xl text-muted-foreground">
                Switch roles and step through the real product path — no video required.
              </p>
            </div>
            <div
              className="inline-flex rounded-xl border border-border bg-muted/40 p-1"
              role="tablist"
              aria-label="Choose role"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'buyer'}
                onClick={() => setRoleAndUrl('buyer')}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition',
                  role === 'buyer'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <ShoppingBag className="h-4 w-4" />
                I want to buy
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'seller'}
                onClick={() => setRoleAndUrl('seller')}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition',
                  role === 'seller'
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Store className="h-4 w-4" />
                I want to sell
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <ol className="space-y-2">
              {steps.map((step, i) => {
                const active = i === stepIndex
                const done = i < stepIndex
                return (
                  <li key={step.title}>
                    <button
                      type="button"
                      onClick={() => setStepIndex(i)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition',
                        active
                          ? 'border-sky-500/40 bg-sky-500/5 shadow-sm'
                          : 'border-transparent hover:border-border hover:bg-muted/40'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          done || active
                            ? 'bg-sky-500 text-white'
                            : 'border border-border bg-background text-muted-foreground'
                        )}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : String(i + 1)}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-foreground">
                          {step.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {step.body}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>

            <div className="rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Step {stepIndex + 1} of {steps.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-lg"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((v) => Math.max(0, v - 1))}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 rounded-lg bg-sky-500 text-white hover:bg-sky-600"
                    onClick={() => {
                      if (stepIndex >= steps.length - 1) {
                        if (role === 'buyer') void router.push('/explore')
                        else goCreateProduct(router, isLogin)
                        return
                      }
                      setStepIndex((v) => v + 1)
                    }}
                  >
                    {stepIndex >= steps.length - 1
                      ? role === 'buyer'
                        ? 'Open Explore'
                        : 'Create listing'
                      : 'Next'}
                  </Button>
                </div>
              </div>

              <FlowPreview role={role} stepIndex={stepIndex} />

              <div className="mt-4 rounded-2xl border border-border bg-muted/30 px-4 py-3">
                <p className="text-sm font-semibold text-foreground">{activeStep.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {activeStep.body}
                </p>
                {activeStep.hint ? (
                  <p className="mt-2 text-xs leading-relaxed text-sky-700 dark:text-sky-300">
                    {activeStep.hint}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {role === 'buyer' ? (
              <>
                <Button
                  className="h-10 rounded-xl bg-sky-500 px-5 font-semibold text-white hover:bg-sky-600"
                  onClick={() => {
                    void router.push('/explore')
                  }}
                >
                  Start browsing
                </Button>
                {!isLogin ? (
                  <Button
                    variant="outline"
                    className="h-10 rounded-xl px-5 font-semibold"
                    onClick={() => goLogin(router, '/welcome?role=buyer')}
                  >
                    Sign in to checkout
                  </Button>
                ) : null}
              </>
            ) : (
              <>
                <Button
                  className="h-10 rounded-xl bg-sky-500 px-5 font-semibold text-white hover:bg-sky-600"
                  onClick={() => goCreateProduct(router, isLogin)}
                >
                  Create a product
                </Button>
                <Button
                  variant="outline"
                  className="h-10 rounded-xl px-5 font-semibold"
                  onClick={() => {
                    void router.push(isLogin ? '/manage' : '/login')
                  }}
                >
                  Open Manage
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="orders" className="relative border-t border-border bg-card/40 scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
          <h2 className="text-3xl font-bold tracking-tight">How an order finishes</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Settlement is non-custodial; completion is explicit. Digital goods skip shipping —
            Payment → Seller complete.
          </p>

          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {ORDER_MILESTONES.map((step, i) => (
              <li
                key={step.title}
                className="rounded-2xl border border-border bg-background p-5 shadow-sm"
              >
                <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="why" className="relative border-t border-border scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
          <h2 className="text-3xl font-bold tracking-tight">Why DeShop</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Built for wallet-to-wallet digital commerce — not a custodial cart that holds your funds.
          </p>

          <div className="mt-10 divide-y divide-border border-y border-border">
            <Principle
              title="Non-custodial"
              body="Buyers pay the seller’s bound address directly. DeShop never holds the funds, so there’s nothing for us to freeze or lose."
            />
            <Principle
              title="Email first, wallet later"
              body="Browse and list without crypto. Buyers connect a wallet only at payment; sellers bind payout addresses when ready to get paid."
            />
            <Principle
              title="Sellable SKUs & Featured guides"
              body="Normal Active listings checkout with variants and stock. Featured / Guides are comparison pages — clear pricing narrative without fake “buy” buttons."
            />
            <Principle
              title="Growth tools when you need them"
              body="Optional coupons, product stories, updates pulse, and Promote credit boosts — separate from Featured, never a quality seal."
            />
          </div>
        </div>
      </section>

      <section id="chains" className="relative border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
          <h2 className="text-3xl font-bold tracking-tight">Pay with what you already hold</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Sellers choose chains and coins in Manage → Wallets. Checkout only shows options they
            enabled.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {SUPPORTED_CHAINS.map((chain) => (
              <span
                key={chain}
                className="rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium"
              >
                {chain}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="relative border-t border-border scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">
          <h2 className="text-3xl font-bold tracking-tight">Questions, answered</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            What people usually ask before a first purchase or first listing.
          </p>

          <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                For buyers
              </h3>
              <div className="mt-4">
                <FaqAccordion items={BUYER_FAQS} idPrefix="buyer" />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                For sellers
              </h3>
              <div className="mt-4">
                <FaqAccordion items={SELLER_FAQS} idPrefix="seller" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-border bg-card/40">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-14 md:flex-row md:items-center md:px-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Ready to try it?</h2>
            <p className="mt-2 max-w-lg text-muted-foreground">
              Explore live listings, or create a product and bind wallets when you want to sell.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              className="h-11 rounded-xl px-6 font-semibold"
              onClick={() => {
                void router.push('/explore')
              }}
            >
              Browse products
            </Button>
            <Button
              className="h-11 rounded-xl bg-sky-500 px-6 font-semibold text-white hover:bg-sky-600"
              onClick={() => goCreateProduct(router, isLogin)}
            >
              Start selling
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

function FlowPreview({ role, stepIndex }: { role: Role; stepIndex: number }) {
  const frames = useMemo(
    () => (role === 'buyer' ? BUYER_FRAMES : SELLER_FRAMES),
    [role]
  )
  const frame = frames[Math.min(stepIndex, frames.length - 1)]

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[linear-gradient(160deg,#0c1c24_0%,#14323c_55%,#1a4a52_100%)] p-4 text-white sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
          <frame.icon className="h-4 w-4 text-sky-200" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-sky-200/80">
            {frame.eyebrow}
          </p>
          <p className="text-sm font-semibold">{frame.title}</p>
        </div>
      </div>
      <ul className="space-y-2">
        {frame.lines.map((line) => (
          <li
            key={line}
            className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white/85"
          >
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const BUYER_FRAMES = [
  {
    icon: ShoppingBag,
    eyebrow: 'Market',
    title: 'Browse aisles & Featured',
    lines: [
      'Gift cards, top-ups, subscriptions',
      'Featured guides for plan comparison',
      'No account needed to look',
    ],
  },
  {
    icon: Package,
    eyebrow: 'Cart',
    title: 'Email unlocks checkout',
    lines: ['Pick variant & quantity', 'Optional seller coupon code', 'Wallet still not required'],
  },
  {
    icon: Wallet,
    eyebrow: 'Payment',
    title: 'Send to seller address',
    lines: ['Exact chain + coin + amount', 'Address shown on the order', 'Non-custodial transfer'],
  },
  {
    icon: CreditCard,
    eyebrow: 'Delivery',
    title: 'Digital goods land on the order',
    lines: ['Seller confirms payment', 'Codes / files unlock', 'Leave a rating when done'],
  },
]

const SELLER_FRAMES = [
  {
    icon: Store,
    eyebrow: 'Account',
    title: 'Manage workspace',
    lines: ['Email signup', 'Draft products & stories', 'No wallet yet'],
  },
  {
    icon: Package,
    eyebrow: 'Listing',
    title: 'Variants & delivery',
    lines: ['Price, stock, options', 'Code pool or file delivery', 'Publish as Active'],
  },
  {
    icon: Wallet,
    eyebrow: 'Wallets',
    title: 'Bind payout addresses',
    lines: ['One address per chain', 'Enable accepted coins', 'Shared across listings'],
  },
  {
    icon: CreditCard,
    eyebrow: 'Orders',
    title: 'Confirm & complete',
    lines: ['Confirm on-chain payment', 'Finish digital delivery', 'Optional Promote & coupons'],
  },
]

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid gap-2 py-6 md:grid-cols-[240px_1fr] md:gap-8">
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-muted-foreground">{body}</p>
    </div>
  )
}

function FaqAccordion({ items, idPrefix }: { items: FaqItem[]; idPrefix: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        const panelId = `${idPrefix}-faq-panel-${i}`
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
            >
              <span className="font-medium">{item.question}</span>
              <span aria-hidden="true" className="font-mono text-sm text-muted-foreground">
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen ? (
              <p id={panelId} className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
