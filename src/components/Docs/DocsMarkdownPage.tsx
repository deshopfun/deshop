import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useSnackPresistStore } from '@/lib'
import { FileText, Loader2, type LucideIcon } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useMarkdownDoc } from '@/hooks/queries/useMarkdownDoc'
import { cn } from '@/lib/utils'

const DOC_NAV = [
  { href: '/docs/privacy-policy', label: 'Privacy' },
  { href: '/docs/terms-and-conditions', label: 'Terms' },
  { href: '/docs/fees', label: 'Fees' },
  { href: '/docs/referral', label: 'Referral' },
] as const

type Props = {
  title: string
  description: string
  url: string
  emptyHint: string
  icon?: LucideIcon
}

const PROSE_CLASS = cn(
  'prose prose-neutral dark:prose-invert max-w-none',
  'prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground',
  'prose-h1:mb-4 prose-h1:text-2xl',
  'prose-h2:mt-8 prose-h2:mb-3 prose-h2:text-xl',
  'prose-h3:mt-6 prose-h3:mb-2 prose-h3:text-lg',
  'prose-p:text-[0.95rem] prose-p:leading-relaxed prose-p:text-foreground/85',
  'prose-li:text-[0.95rem] prose-li:leading-relaxed prose-li:my-1',
  'prose-a:text-sky-500 prose-a:no-underline hover:prose-a:underline',
  'prose-strong:text-foreground',
  'prose-ul:text-foreground/85 prose-ol:text-foreground/85',
  'prose-blockquote:border-l-sky-500 prose-blockquote:text-muted-foreground',
  'prose-hr:border-border',
  'prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:text-sm prose-code:before:content-none prose-code:after:content-none',
  'prose-table:text-sm prose-th:border-border prose-td:border-border'
)

export default function DocsMarkdownPage({
  title,
  description,
  url,
  emptyHint,
  icon: Icon = FileText,
}: Props) {
  const router = useRouter()
  const docQuery = useMarkdownDoc(url)

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (docQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (docQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [docQuery.isError, docQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Documentation"
        className="flex flex-wrap items-center gap-2"
      >
        {DOC_NAV.map((item) => {
          const active = router.pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                active
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : 'border-border bg-card text-muted-foreground hover:border-sky-500/40 hover:text-sky-600'
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="p-5 sm:p-8">
          {docQuery.isLoading ? (
            <div className="flex flex-col gap-3 py-4">
              <div className="h-7 w-40 animate-pulse rounded bg-muted sm:w-56" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-[92%] animate-pulse rounded bg-muted" />
              <div className="h-4 w-[85%] animate-pulse rounded bg-muted" />
              <div className="mt-4 h-6 w-32 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-[88%] animate-pulse rounded bg-muted" />
              <div className="flex items-center justify-center gap-2 pt-6 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Loading document…</span>
              </div>
            </div>
          ) : docQuery.data ? (
            <div className={PROSE_CLASS} dangerouslySetInnerHTML={{ __html: docQuery.data }} />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <FileText className="h-7 w-7 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-foreground">No content available</p>
              <p className="max-w-sm text-xs text-muted-foreground">{emptyHint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
