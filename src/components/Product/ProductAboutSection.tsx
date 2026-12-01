import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import SectionEditButton from './SectionEditButton'

type Props = {
  html: string
  showAbout: boolean
  setShowAbout: (v: boolean | ((prev: boolean) => boolean)) => void
  aboutExpanded: boolean
  setAboutExpanded: (v: boolean | ((prev: boolean) => boolean)) => void
  /** When true, show the section even without HTML so owners can add content. */
  forceShow?: boolean
}

export default function ProductAboutSection({
  html,
  showAbout,
  setShowAbout,
  aboutExpanded,
  setAboutExpanded,
  forceShow = false,
}: Props) {
  if (!html && !forceShow) return null

  return (
    <section
      id="overview"
      className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="mb-0 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-expanded={showAbout}
          onClick={() => setShowAbout((v) => !v)}
          className="group flex min-w-0 flex-1 items-center justify-between gap-4 text-left"
        >
          <h2 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-sky-500">
            About this product
          </h2>
          {html ? (
            <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-sky-500">
              {showAbout ? 'Hide' : 'Show'}
              <ChevronDown
                className={cn('h-4 w-4 transition-transform duration-200', showAbout && 'rotate-180')}
              />
            </span>
          ) : null}
        </button>
        <SectionEditButton target="basics" label="Edit" />
      </div>

      {!html ? (
        <div className="mt-5 rounded-xl border border-dashed border-sky-500/30 bg-sky-500/5 px-4 py-8 text-center text-sm text-muted-foreground">
          No description yet. Click Edit to write the product overview.
        </div>
      ) : null}

      {html && showAbout ? (
        <div className="mt-5">
          <div
            className={cn(
              'relative',
              !aboutExpanded && html.length > 800 ? 'max-h-72 overflow-hidden' : ''
            )}
          >
            <div
              className={cn(
                'prose prose-sm max-w-none prose-neutral dark:prose-invert',
                'prose-headings:font-semibold prose-headings:tracking-tight',
                'prose-p:leading-relaxed prose-a:text-sky-500 prose-a:no-underline hover:prose-a:underline',
                'prose-strong:text-foreground',
                'prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none'
              )}
              dangerouslySetInnerHTML={{ __html: html }}
            />
            {!aboutExpanded && html.length > 800 ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-card to-transparent" />
            ) : null}
          </div>
          {html.length > 800 ? (
            <button
              type="button"
              onClick={() => setAboutExpanded((v) => !v)}
              className="mt-3 flex items-center gap-1 text-xs font-medium text-sky-500 hover:underline"
            >
              {aboutExpanded ? 'Show less' : 'Show more'}
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-200',
                  aboutExpanded && 'rotate-180'
                )}
              />
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
