import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUp,
  GitCompareArrows,
  Loader2,
  MessageSquareText,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAdvisorChat, type AdvisorChatResult } from '@/hooks/queries/useAdvisor'
import { cn } from '@/lib/utils'

const DEFAULT_PROMPTS = [
  'Non-custodial Bitcoin payments I can self-host',
  'Best wallet for daily crypto use',
  'Open-source tools for builders',
  'Compare payment gateways for my store',
]

type ChatTurn = {
  role: 'user' | 'assistant'
  text: string
  data?: AdvisorChatResult
}

const AiAdvisor = () => {
  const advisor = useAdvisorChat()
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const prompts = useMemo(() => {
    const last = [...turns].reverse().find((t) => t.role === 'assistant' && t.data)
    return last?.data?.suggested_prompts?.length
      ? last.data.suggested_prompts.slice(0, 4)
      : DEFAULT_PROMPTS
  }, [turns])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [turns, advisor.isPending])

  const ask = async (message: string) => {
    const trimmed = message.trim()
    if (!trimmed || advisor.isPending) return
    setTurns((prev) => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    try {
      const data = await advisor.mutateAsync({ message: trimmed, product_type: 'ALL' })
      setTurns((prev) => [...prev, { role: 'assistant', text: data.reply, data }])
    } catch (err) {
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Advisor unavailable right now.',
        },
      ])
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void ask(input)
  }

  const empty = turns.length === 0 && !advisor.isPending

  return (
    <section id="advisor" className="scroll-mt-24">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-sm">
        {/* Atmosphere */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(6,182,212,0.08),transparent_50%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-sky-400/10 blur-3xl"
        />

        <div className="relative flex flex-col">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 px-5 py-5 sm:px-7 sm:py-6">
            <div className="min-w-0 max-w-2xl">
              <div className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
                  <MessageSquareText className="h-3.5 w-3.5" />
                </span>
                Product advisor
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                What are you looking for?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Ask across the whole catalog. Answers use Gemini when configured, still grounded on
                active Deshop listings — not a live price oracle.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-background/70 px-3 py-2 text-sm font-medium text-foreground transition-colors hover:border-sky-500/40 hover:text-sky-700 dark:hover:text-sky-300"
            >
              <GitCompareArrows className="h-4 w-4 text-sky-600" />
              Browse catalog
              <ArrowRight className="h-3.5 w-3.5 opacity-60" />
            </Link>
          </div>

          {/* Transcript */}
          <div
            ref={scrollRef}
            className="flex max-h-[min(52vh,480px)] min-h-[280px] flex-col gap-4 overflow-y-auto px-5 py-5 sm:px-7"
          >
            {empty ? (
              <div className="flex flex-1 flex-col justify-center gap-6 py-2">
                <div className="mx-auto flex max-w-md flex-col items-center text-center">
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-300">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-medium text-foreground">Start with a scenario</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Or type your own constraints below — we’ll shortlist and show a compare strip.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {prompts.map((p, i) => (
                    <button
                      key={p}
                      type="button"
                      disabled={advisor.isPending}
                      onClick={() => void ask(p)}
                      className={cn(
                        'group rounded-2xl border border-border/80 bg-background/60 px-4 py-3.5 text-left transition-all',
                        'hover:-translate-y-0.5 hover:border-sky-500/35 hover:bg-sky-500/[0.06] hover:shadow-sm',
                        'disabled:opacity-50'
                      )}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-600/80 dark:text-sky-400/80">
                        Try
                      </span>
                      <span className="mt-1 block text-sm font-medium leading-snug text-foreground group-hover:text-sky-900 dark:group-hover:text-sky-100">
                        {p}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              turns.map((turn, idx) => (
                <div
                  key={`${turn.role}-${idx}`}
                  className={cn(
                    'flex gap-3',
                    turn.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {turn.role === 'assistant' ? (
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-300">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                  ) : null}

                  <div
                    className={cn(
                      'max-w-[min(100%,36rem)] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
                      turn.role === 'user'
                        ? 'rounded-br-md bg-sky-500 text-white'
                        : 'rounded-bl-md border border-border/80 bg-background/80 text-foreground backdrop-blur-sm'
                    )}
                  >
                    <div className="whitespace-pre-wrap">{turn.text.replace(/\*\*/g, '')}</div>

                    {turn.data?.recommendations?.length ? (
                      <div className="mt-3 space-y-2 border-t border-border/50 pt-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                          Shortlist
                        </p>
                        {turn.data.recommendations.map((rec, recIdx) => (
                          <Link
                            key={rec.product_id}
                            href={`/products/${rec.slug}`}
                            className="flex gap-3 rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5 transition-colors hover:border-sky-500/40 hover:bg-sky-500/5"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-xs font-bold text-sky-700 dark:text-sky-300">
                              {recIdx + 1}
                            </span>
                            <span className="min-w-0">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="truncate font-semibold text-foreground">
                                  {rec.title}
                                </span>
                                {rec.product_type ? (
                                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                    {rec.product_type}
                                  </span>
                                ) : null}
                                {rec.is_promote === 'true' ? (
                                  <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                                    Featured
                                  </span>
                                ) : null}
                              </span>
                              <span className="mt-0.5 block text-xs text-muted-foreground">
                                {rec.reason}
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {turn.data?.compare_rows?.length ? (
                      <div className="mt-3 overflow-hidden rounded-xl border border-border/70">
                        <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Compare snapshot
                          </span>
                          <Link
                            href={turn.data.compare_path || '/compare/payments'}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 hover:underline dark:text-sky-400"
                          >
                            Open full
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-[480px] w-full text-left text-[11px]">
                            <thead>
                              <tr className="border-b border-border/60">
                                <th className="px-3 py-2 font-semibold text-foreground">Product</th>
                                {(turn.data.compare_labels || []).slice(0, 3).map((label) => (
                                  <th
                                    key={label}
                                    className="px-3 py-2 font-semibold text-muted-foreground"
                                  >
                                    {label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {turn.data.compare_rows.map((row) => (
                                <tr
                                  key={row.product_id}
                                  className="border-b border-border/40 last:border-0"
                                >
                                  <td className="px-3 py-2 font-medium">
                                    <Link
                                      href={`/products/${row.slug}`}
                                      className="text-sky-700 hover:underline dark:text-sky-300"
                                    >
                                      {row.vendor || row.title}
                                    </Link>
                                  </td>
                                  {(turn.data?.compare_labels || []).slice(0, 3).map((label) => (
                                    <td key={label} className="px-3 py-2 text-muted-foreground">
                                      {row.specs?.[label] || '—'}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))
            )}

            {advisor.isPending ? (
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                </span>
                <div className="rounded-2xl rounded-bl-md border border-border/80 bg-background/80 px-4 py-3 text-sm text-muted-foreground">
                  Matching Featured listings…
                </div>
              </div>
            ) : null}
          </div>

          {/* Follow-up chips when chatting */}
          {!empty ? (
            <div className="flex gap-2 overflow-x-auto border-t border-border/60 px-5 py-3 sm:px-7">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={advisor.isPending}
                  onClick={() => void ask(p)}
                  className="shrink-0 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-sky-500/40 hover:text-foreground disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          ) : null}

          {/* Composer */}
          <form
            onSubmit={onSubmit}
            className="border-t border-border/70 bg-background/50 px-4 py-4 backdrop-blur-sm sm:px-6"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-sm focus-within:border-sky-500/50 focus-within:ring-2 focus-within:ring-sky-500/20">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. non-custodial, can self-host, Bitcoin first…"
                className="h-11 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground/70"
                disabled={advisor.isPending}
              />
              <Button
                type="submit"
                size="icon"
                disabled={advisor.isPending || !input.trim()}
                className="h-10 w-10 shrink-0 rounded-xl bg-sky-500 text-white hover:bg-sky-600 disabled:opacity-40"
                aria-label="Send"
              >
                {advisor.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUp className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="mt-2 px-1 text-[11px] text-muted-foreground">
              Grounded on Deshop Featured data · always verify fees on the official site
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}

export default AiAdvisor
