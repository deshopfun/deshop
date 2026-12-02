import { useRouter } from 'next/router'
import { useState } from 'react'
import { useUserPresistStore } from '@/lib'
import { goCreateProduct } from '@/utils/authRoute'
import { PRODUCT_TYPE } from '@/packages/constants'
import { CHAINNAMES } from '@/packages/constants/blockchain'
import { useShallow } from 'zustand/react/shallow'
import { Button } from '@/components/ui/button'
import ThemeCycleButton from '@/components/Theme/ThemeCycleButton'
import { DeshopMark } from '@/components/Logo/DeshopMark'
import { cn } from '@/lib/utils'

interface DeshopWelcomeProps {
  className?: string
}

interface Step {
  title: string
  body: string
}

interface FaqItem {
  question: string
  answer: string
}

const BUYER_STEPS: Step[] = [
  {
    title: 'Browse & compare',
    body: 'Open any listing to see variants, pricing, and stock. No account or wallet needed to look around.',
  },
  {
    title: 'Sign in & check out',
    body: 'Email login unlocks cart and checkout. Pick options and quantity — still no wallet until you pay.',
  },
  {
    title: 'Pay on-chain',
    body: "Send crypto to the seller's payout address. After they confirm payment, they complete the digital order — no shipping or receipt step for you.",
  },
]

const SELLER_STEPS: Step[] = [
  {
    title: 'Sign up with email',
    body: 'Create an account and open Manage — no crypto wallet needed to start listing.',
  },
  {
    title: 'List products & bind wallets',
    body: 'Create a digital product with variants (price, stock), set it Active, then bind payout addresses per chain in Manage → Wallets.',
  },
  {
    title: 'Confirm payment & finish orders',
    body: 'Buyers pay straight to your addresses. Confirm payment, then complete the digital order from Manage — no shipping step.',
  },
]

const ORDER_MILESTONES: Step[] = [
  {
    title: 'Payment sent',
    body: 'Buyer pays on-chain to the seller address shown on the order, within the payment window.',
  },
  {
    title: 'Seller confirms payment',
    body: 'Once the transfer is detected (or a tx id is submitted), the seller confirms receipt of funds.',
  },
  {
    title: 'Seller completes the order',
    body: 'Digital goods skip shipping. The seller marks the order complete, and the buyer can leave a rating.',
  },
]

const BUYER_FAQS: FaqItem[] = [
  {
    question: 'Do I need a crypto wallet to sign up?',
    answer:
      'No. You create your account with just an email address. A wallet is only needed later, at the moment you decide to pay for something.',
  },
  {
    question: 'What happens after I send payment?',
    answer:
      'The seller confirms the on-chain payment, then completes the digital order. There is no shipping or buyer receipt step — you can leave a rating when it is done.',
  },
  {
    question: "What's the refund policy?",
    answer:
      'DeShop never holds funds, so refunds are handled by each seller. Ask them in chat or check the listing before you buy; sellers can confirm a refund from Manage when agreed.',
  },
  {
    question: 'Any wallet safety tips before I pay?',
    answer:
      'Double-check the chain, coin, amount, and address on the payment page before sending. For a large first payment, try a small test first. Never share your seed phrase, and only pay the address shown for that order.',
  },
]

const SELLER_FAQS: FaqItem[] = [
  {
    question: 'Do listings need platform review?',
    answer:
      'No. You control Draft, Active, and Archived yourself from the product page. Finish variants and pricing before you switch a listing to Active.',
  },
  {
    question: 'Do I need a separate wallet for each product?',
    answer:
      'No. Bind payout addresses once per chain in Manage → Wallets, and choose which coins you accept. Every Active listing can receive payment to those same addresses.',
  },
  {
    question: 'What does DeShop charge?',
    answer:
      'Check the current fees page in the footer. Trading settles wallet to wallet; any listing or featured placement fees are shown before you publish.',
  },
  {
    question: "Can I edit a listing after it's live?",
    answer:
      'Yes. Update description, variants, pricing, and status any time from your product page or Manage → Products. Change payout addresses in Manage → Wallets when you need to.',
  },
]

const FEATURED_CATEGORIES = [
  PRODUCT_TYPE.OPENSOURCE,
  PRODUCT_TYPE.AI,
  PRODUCT_TYPE.DEVTOOLS,
  PRODUCT_TYPE.PAYMENTS,
  PRODUCT_TYPE.DEFI,
  PRODUCT_TYPE.PRODUCTIVITY,
  PRODUCT_TYPE.EDUCATION,
  PRODUCT_TYPE.OTHER,
]

const SUPPORTED_CHAINS = Object.values(CHAINNAMES)

export default function DeshopWelcome({ className = '' }: DeshopWelcomeProps) {
  const router = useRouter()
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  return (
    <div className={cn('relative min-h-screen bg-background text-foreground antialiased', className)}>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-50 via-transparent to-cyan-50 dark:from-sky-500/10 dark:via-transparent dark:to-cyan-500/5" />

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
            <a href="#how-it-works" className="transition hover:text-foreground">
              How it works
            </a>
            <a href="#orders" className="transition hover:text-foreground">
              Orders
            </a>
            <a href="#why" className="transition hover:text-foreground">
              Why DeShop
            </a>
            <a href="#chains" className="transition hover:text-foreground">
              Chains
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

      <section className="relative mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:px-10 md:py-24">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
            Crypto marketplace
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
            List, buy, and settle wallet to wallet.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            DeShop is a marketplace for digital products with crypto checkout. Sign up with email,
            bind payout addresses when you sell, and pay on-chain only when you buy — funds never
            sit with us.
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
          </div>
        </div>

        <OrderPreviewCard />
      </section>

      <section className="relative border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Categories on DeShop
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  void router.push(`/explore?type=${encodeURIComponent(cat)}`)
                }}
                className="rounded-full border border-border bg-background px-3.5 py-1.5 text-sm text-muted-foreground transition hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-sky-400"
              >
                {cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                void router.push('/explore')
              }}
              className="rounded-full border border-dashed border-border px-3.5 py-1.5 text-sm font-medium text-sky-600 transition hover:border-sky-500 dark:text-sky-400"
            >
              View all
            </button>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="relative border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Email gets you in. Buyers only need a wallet at checkout; sellers bind payout addresses
            per chain when they&apos;re ready to get paid.
          </p>

          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
            <StepTrack label="For buyers" steps={BUYER_STEPS} />
            <StepTrack label="For sellers" steps={SELLER_STEPS} />
          </div>
        </div>
      </section>

      <section id="orders" className="relative border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <h2 className="text-3xl font-bold tracking-tight">How an order finishes</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Settlement is non-custodial, but completion is explicit — payment, then seller complete.
            Digital goods skip shipping. That matches what you see in Manage → Orders.
          </p>

          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      <section id="why" className="relative border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <h2 className="text-3xl font-bold tracking-tight">Why DeShop</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Built around wallet-to-wallet checkout and a seller-owned workspace — not a custodial
            cart.
          </p>

          <div className="mt-12 divide-y divide-border border-y border-border">
            <Principle
              title="Non-custodial"
              body="Buyers pay the seller's bound address directly. DeShop never holds the funds, so there's nothing for us to freeze or lose."
            />
            <Principle
              title="Your addresses, your chains"
              body="Sellers bind payout addresses per chain in Manage → Wallets and choose which coins to accept. Listings share those wallets — no per-product address setup."
            />
            <Principle
              title="Variants & inventory"
              body="Each product can define options, prices, and stock for digital delivery. Only Active listings with buyable variants show up for checkout."
            />
            <Principle
              title="You publish when ready"
              body="No listing review gate. Switch Draft, Active, or Archived yourself. Chat, notifications, and ratings stay attached to the real order flow."
            />
          </div>
        </div>
      </section>

      <section id="chains" className="relative border-t border-border bg-card/40">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <h2 className="text-3xl font-bold tracking-tight">Pay with what you already hold</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Sellers choose which chains and coins to accept. At checkout you only see the options
            they enabled in Manage → Wallets.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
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

      <section id="faq" className="relative border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-20 md:px-10">
          <h2 className="text-3xl font-bold tracking-tight">Questions, answered</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            What people usually ask before their first purchase, or their first listing.
          </p>

          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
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
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center md:px-10">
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

function OrderPreviewCard() {
  return (
    <div className="relative mx-auto w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg">
      <div className="flex items-center justify-between border-b border-dashed border-border pb-4">
        <span className="font-mono text-xs tracking-wide text-muted-foreground">Order · Manage</span>
        <span className="rounded-full bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-700 dark:text-sky-300">
          Active listing
        </span>
      </div>

      <div className="mt-4">
        <h3 className="text-xl font-bold">Dev toolkit license</h3>
        <p className="mt-1 text-sm text-muted-foreground">Variant · Pro · Digital delivery</p>
      </div>

      <dl className="mt-6 space-y-3 border-t border-border pt-4 font-mono text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Amount</dt>
          <dd>49 USDT</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Payout</dt>
          <dd>Solana</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">Step</dt>
          <dd className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Awaiting complete
          </dd>
        </div>
      </dl>

      <div className="mt-5 grid grid-cols-3 gap-1.5">
        {['Pay', 'Paid', 'Done'].map((label, i) => (
          <div key={label} className="text-center">
            <div
              className={cn(
                'mx-auto h-1.5 rounded-full',
                i < 2 ? 'bg-sky-500' : 'bg-muted'
              )}
            />
            <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        Wallet to wallet. Seller confirmed payment — next they complete this digital order. No
        shipping step.
      </p>
    </div>
  )
}

function StepTrack({ label, steps }: { label: string; steps: Step[] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </h3>
      <ol className="relative mt-6 space-y-8 border-l border-border pl-6">
        {steps.map((step, i) => (
          <li key={step.title} className="relative">
            <span className="absolute -left-[29px] top-0 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h4 className="font-semibold">{step.title}</h4>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="grid gap-2 py-6 md:grid-cols-[220px_1fr] md:gap-8">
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
            {isOpen && (
              <p id={panelId} className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
