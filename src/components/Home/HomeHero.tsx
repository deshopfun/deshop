import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import { Syne, Figtree } from 'next/font/google'
import { cn } from '@/lib/utils'

const display = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-deshop-display',
})

const body = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-deshop-body',
})

/**
 * Compact full-width hero (breakout via negative margin — no 100vw to avoid horizontal scroll).
 */
const HomeHero = () => {
  return (
    <section
      className={cn(
        display.variable,
        body.variable,
        'relative w-full overflow-hidden',
        '-mx-3 sm:-mx-4 lg:-mx-6',
        '-mt-4 sm:-mt-5 lg:-mt-6'
      )}
    >
      <div
        className="relative isolate min-h-[min(40vh,360px)] w-full sm:min-h-[min(44vh,380px)]"
        style={{
          background:
            'radial-gradient(120% 80% at 70% 20%, #1d4e63 0%, transparent 55%), linear-gradient(145deg, #0c1c24 0%, #14323c 42%, #1a4a52 100%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.06\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }}
        />
        <div
          aria-hidden
          className="home-hero-orb pointer-events-none absolute right-0 top-[6%] h-[min(45vmin,280px)] w-[min(45vmin,280px)] translate-x-1/4 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(56,189,248,0.45), rgba(14,116,144,0.12) 45%, transparent 70%)',
          }}
        />
        <div
          aria-hidden
          className="home-hero-orb-delay pointer-events-none absolute bottom-0 left-0 h-[min(32vmin,200px)] w-[min(32vmin,200px)] -translate-x-1/4 translate-y-1/4 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(251,146,60,0.22), transparent 65%)',
          }}
        />

        <div className="relative mx-auto flex min-h-[min(40vh,360px)] w-full max-w-[1400px] flex-col justify-center px-5 py-8 sm:min-h-[min(44vh,380px)] sm:px-8 sm:py-10 lg:px-10">
          <div className="home-hero-rise max-w-2xl">
            <p
              className="text-xs font-medium text-sky-200/80 sm:text-sm"
              style={{ fontFamily: 'var(--font-deshop-body), sans-serif' }}
            >
              Gift cards · Game top-ups · Subscriptions
            </p>

            <h1
              className="mt-2.5 text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:mt-3 sm:text-[2.35rem] lg:text-[2.65rem]"
              style={{ fontFamily: 'var(--font-deshop-display), sans-serif' }}
            >
              <span
                className="block text-white"
                style={{ textShadow: '0 2px 24px rgba(0,0,0,0.35)' }}
              >
                Virtual goods.
              </span>
              <span className="mt-1 block font-extrabold">
                <span
                  className="bg-gradient-to-r from-sky-200 via-cyan-100 to-teal-50 bg-clip-text text-transparent"
                  style={{
                    textShadow: 'none',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Paid in crypto.
                </span>
              </span>
            </h1>

            <p
              className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70 sm:text-base sm:leading-7"
              style={{ fontFamily: 'var(--font-deshop-body), sans-serif' }}
            >
              Gift cards, game top-ups, and subscriptions — checkout{' '}
              <span className="font-medium text-white/90">wallet to wallet</span>.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Link
                href="/explore?type=gift-cards"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-sky-400 px-5 text-sm font-semibold text-slate-900 shadow-lg shadow-sky-500/25 transition hover:bg-sky-300"
                style={{ fontFamily: 'var(--font-deshop-body), sans-serif' }}
              >
                Shop gift cards
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/explore?type=game-top-up"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-5 text-sm font-medium text-white/95 backdrop-blur-md transition hover:border-white/35 hover:bg-white/12"
                style={{ fontFamily: 'var(--font-deshop-body), sans-serif' }}
              >
                <Search className="h-4 w-4 opacity-80" />
                Game top-up
              </Link>
              <Link
                href="/welcome"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-white/65 transition hover:text-white"
                style={{ fontFamily: 'var(--font-deshop-body), sans-serif' }}
              >
                How it works
                <ArrowRight className="h-3.5 w-3.5 opacity-70" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .home-hero-orb {
          animation: homeOrb 14s ease-in-out infinite alternate;
        }
        .home-hero-orb-delay {
          animation: homeOrb 18s ease-in-out infinite alternate-reverse;
        }
        .home-hero-rise {
          animation: homeRise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes homeOrb {
          from {
            transform: translate3d(0, 0, 0) scale(1);
          }
          to {
            transform: translate3d(-2%, 3%, 0) scale(1.04);
          }
        }
        @keyframes homeRise {
          from {
            opacity: 0;
            transform: translate3d(0, 20px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .home-hero-orb,
          .home-hero-orb-delay,
          .home-hero-rise {
            animation: none;
          }
        }
      `}</style>
    </section>
  )
}

export default HomeHero