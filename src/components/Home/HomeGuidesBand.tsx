import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

/** Secondary conversion band: open-source / tool guides (not inventory SKUs). */
const HomeGuidesBand = () => {
  return (
    <section className="relative overflow-hidden rounded-3xl">
      <div
        className="relative px-5 py-10 sm:px-8 sm:py-12 lg:px-10"
        style={{
          background:
            'linear-gradient(120deg, #f0f9ff 0%, #e0f2fe 45%, #ecfeff 100%)',
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 top-0 h-40 w-40 rounded-full bg-sky-400/20 blur-2xl dark:hidden"
        />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-800/70">
            Guides
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Compare tools before you commit
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Featured selection guides for payments, open source, and builder stacks — then verify
            pricing on the official site.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/explore?type=guides"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Open Guides
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/compare/payments"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-5 text-sm font-semibold text-slate-800 transition hover:bg-white"
            >
              Payments compare
            </Link>
            <Link
              href="/compare/open-source"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-5 text-sm font-semibold text-slate-800 transition hover:bg-white"
            >
              Open Source pricing
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HomeGuidesBand
