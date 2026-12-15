import { ReactNode, useEffect, useState } from 'react'
import { Check, ChevronDown, ZoomIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { ProductFaqType, ProductHighlightType, ProductSpecType } from '@/utils/types'
import { safeJsonLd } from '@/utils/seo'
import RemoteImage from '@/components/Image/RemoteImage'
import SectionEditButton from './SectionEditButton'
import type { OwnerEditTarget } from './OwnerEditContext'
import ProductPromoteCta from './ProductPromoteCta'

const Shell = ({
  id,
  title,
  subtitle,
  editTarget,
  editLabel,
  children,
}: {
  id: string
  title: string
  subtitle?: string
  editTarget?: OwnerEditTarget
  editLabel?: string
  children: ReactNode
}) => (
  <section
    id={id}
    className="scroll-mt-32 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
  >
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
      {editTarget ? <SectionEditButton target={editTarget} label={editLabel} /> : null}
    </div>
    {children}
  </section>
)

function EmptyOwnerHint({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-sky-500/30 bg-sky-500/5 px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  )
}

export const SectionNav = ({
  items,
  stickyTop = 0,
}: {
  items: { id: string; label: string }[]
  stickyTop?: number
}) => {
  const [active, setActive] = useState(items[0]?.id ?? '')

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      { rootMargin: '-30% 0px -60% 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  return (
    <nav
      style={{ top: stickyTop }}
      className="sticky z-30 -mx-4 px-4 py-2.5 bg-background/85 backdrop-blur border-b border-border"
    >
      <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() =>
              document.getElementById(it.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className={cn(
              'shrink-0 px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors',
              active === it.id
                ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/20'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {it.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

export const HighlightsSection = ({ items }: { items: ProductHighlightType[] }) => (
  <Shell id="highlights" title="Highlights" editTarget="highlights">
    {items.length === 0 ? (
      <EmptyOwnerHint>No highlights yet. Click Edit to add selling points.</EmptyOwnerHint>
    ) : (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map((h, i) => (
          <div
            key={i}
            className="flex gap-3 rounded-xl border border-border bg-muted/40 p-4 transition-colors hover:bg-muted/70"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-500">
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{h.title}</p>
              {h.description && (
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{h.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </Shell>
)

export const PlansSection = ({
  productId,
  image,
  caption,
  website,
  productWebsite,
  onOpen,
}: {
  productId?: number
  image?: string
  caption?: string
  website?: string
  /** Homepage / docs — shown as secondary CTA when different from pricing URL. */
  productWebsite?: string
  onOpen: (src: string) => void
}) => {
  const src = image ? GetAbosolutePathByRelative(image) : ''
  const hasOutbound = Boolean(website || productWebsite)
  return (
    <Shell
      id="plans"
      title="Plans & Pricing"
      subtitle="Pricing snapshot from the seller — tap the image to enlarge"
      editTarget="plans"
    >
      {!image ? (
        <EmptyOwnerHint>No plan image yet. Click Edit to upload pricing visuals.</EmptyOwnerHint>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onOpen(src)}
              className="group relative mx-auto flex max-h-[min(22rem,48vh)] w-full max-w-xl cursor-zoom-in items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/30 p-3 sm:p-4"
            >
              <RemoteImage
                src={src}
                alt="Plans and pricing"
                width={960}
                height={540}
                className="max-h-[min(20rem,44vh)] w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 90vw, 480px"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white opacity-90 shadow-sm backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" /> Enlarge
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5 lg:pt-1">
            {caption ? (
              <div className="rounded-xl border border-border bg-muted/30 px-3.5 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Snapshot note
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground">{caption}</p>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                Confirm live pricing and plan limits on the official page before you buy or
                integrate.
              </p>
            )}

            {hasOutbound ? (
              <ProductPromoteCta
                productId={productId}
                website={productWebsite}
                pricingUrl={website}
                pricingCaption={caption}
              />
            ) : null}
          </div>
        </div>
      )}
    </Shell>
  )
}

export const SpecsSection = ({ items }: { items: ProductSpecType[] }) => (
  <Shell id="specs" title="Specifications" editTarget="specs">
    {items.length === 0 ? (
      <EmptyOwnerHint>No specs yet. Click Edit to add product details.</EmptyOwnerHint>
    ) : (
      <dl className="overflow-hidden rounded-xl border border-border text-sm">
        {items.map((s, i) => (
          <div
            key={i}
            className={cn(
              'grid grid-cols-3 gap-3 px-4 py-3.5 sm:grid-cols-4 sm:gap-4',
              i % 2 === 0 ? 'bg-muted/40' : 'bg-card',
              i > 0 && 'border-t border-border'
            )}
          >
            <dt className="col-span-1 font-medium text-muted-foreground">{s.label}</dt>
            <dd className="col-span-2 break-words leading-relaxed text-foreground sm:col-span-3">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    )}
  </Shell>
)

export const FaqSection = ({ items }: { items: ProductFaqType[] }) => {
  const [open, setOpen] = useState<number | null>(0)

  const jsonLd = safeJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  })

  return (
    <Shell id="faq" title="Frequently asked questions" editTarget="faqs" editLabel="Edit FAQ">
      {items.length > 0 ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      ) : null}
      {items.length === 0 ? (
        <EmptyOwnerHint>No FAQs yet. Click Edit to answer common questions.</EmptyOwnerHint>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border">
          {items.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={i} className={cn(isOpen && 'bg-muted/30')}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
                >
                  <span className="text-sm font-semibold text-foreground">{f.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                      isOpen && 'rotate-180 text-sky-500'
                    )}
                  />
                </button>
                {isOpen ? (
                  <p className="px-4 pb-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {f.answer}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </Shell>
  )
}
