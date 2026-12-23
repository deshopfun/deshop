import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { ArrowRight, ChevronDown, ChevronUp, Mail, Send } from 'lucide-react'
import LanguageSwitcher from '../Language/LanguageSwitcher'
import { PRODUCT_TYPE } from '@/packages/constants'
import { SiDiscord, SiGithub, SiX } from '@icons-pack/react-simple-icons'
import { DeshopMark } from '@/components/Logo/DeshopMark'
import { cn } from '@/lib/utils'

const SOCIAL_LINKS = [
  { href: 'https://discord.gg/RAqyy7wf2d', label: 'Discord', icon: SiDiscord },
  { href: 'https://t.me/deshop_support', label: 'Telegram', icon: Send },
  { href: 'https://x.com/deshop_space', label: 'X (Twitter)', icon: SiX },
  { href: 'https://github.com/deshopfun', label: 'GitHub', icon: SiGithub },
]

const SUPPORT_LINKS = [
  { href: '/support', label: 'Help Center' },
  { href: 'mailto:support@deshop.space', label: 'Contact us', external: true },
  { href: 'https://t.me/deshop_support', label: 'Telegram Support', external: true },
  { href: '/docs/fees', label: 'Fees' },
  { href: '/docs/referral', label: 'Referral' },
  { href: 'https://deshop.instatus.com', label: 'Status', external: true },
]

const COMPANY_LINKS = [
  { href: '/welcome', label: 'How it works' },
  { href: 'https://docs.deshop.space', label: 'Documentation', external: true },
  { href: '/docs/terms-and-conditions', label: 'Terms of Use' },
  { href: '/docs/privacy-policy', label: 'Privacy Policy' },
  { href: '/explore', label: 'Explore' },
  { href: '/create', label: 'Start Selling' },
]

const LEGAL_LINKS = [
  { href: '/docs/privacy-policy', label: 'Privacy' },
  { href: '/docs/terms-and-conditions', label: 'Terms' },
  { href: '/docs/fees', label: 'Fees' },
]

const DEFAULT_CATEGORY_COUNT = 10

function FooterLink({
  href,
  children,
  external,
}: {
  href: string
  children: React.ReactNode
  external?: boolean
}) {
  const className =
    'text-sm text-muted-foreground transition-colors hover:text-sky-600'

  if (external || href.startsWith('http') || href.startsWith('mailto:')) {
    return (
      <a
        href={href}
        className={className}
        {...(href.startsWith('http')
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        'fixed bottom-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg transition-all hover:bg-sky-600',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      )}
    >
      <ChevronUp size={20} />
    </button>
  )
}

const HomeFooter = () => {
  const router = useRouter()
  const [showAllCategories, setShowAllCategories] = useState(false)

  const categories = Object.entries(PRODUCT_TYPE)
  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, DEFAULT_CATEGORY_COUNT)

  return (
    <>
      <footer className="mt-16 border-t border-border bg-gradient-to-b from-muted/30 via-muted/40 to-muted/50 text-foreground">
        <div className="mx-auto w-full max-w-[1400px] px-4 pb-8 pt-10 sm:px-6 sm:pt-12 lg:px-8">
          {/* Brand + CTA */}
          <div className="mb-10 flex flex-col gap-6 rounded-2xl border border-border/80 bg-card/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="min-w-0">
              <Link href="/" className="group inline-flex items-center gap-2.5">
                <DeshopMark className="h-9 w-9 transition-transform group-hover:scale-[1.03]" />
                <span className="text-xl font-extrabold tracking-[0.04em] text-sky-500">
                  DESHOP
                </span>
              </Link>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Marketplace for digital products with crypto checkout — list, sell, and settle
                wallet to wallet.
              </p>
            </div>
            <Link
              href="/create"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-sky-600"
            >
              Start selling
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-6 lg:col-span-7">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Browse by category
                </p>
                <Link
                  href="/explore"
                  className="text-xs font-medium text-sky-600 transition-colors hover:text-sky-500"
                >
                  View all →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {visibleCategories.map(([key, value]) => (
                  <Link
                    key={key}
                    href={`/explore?type=${key}`}
                    className="rounded-full border border-border bg-background/50 px-3 py-1.5 text-sm text-foreground/90 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10 hover:text-sky-600"
                  >
                    {value}
                  </Link>
                ))}
              </div>
              {categories.length > DEFAULT_CATEGORY_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAllCategories((v) => !v)}
                  className="mt-3 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showAllCategories ? (
                    <>
                      Show less <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Show all {categories.length} <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-8 md:col-span-6 lg:col-span-5">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Support
                </p>
                <ul className="flex flex-col gap-2.5">
                  {SUPPORT_LINKS.map((link) => (
                    <li key={link.label}>
                      <FooterLink href={link.href} external={link.external}>
                        {link.label}
                      </FooterLink>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Company
                </p>
                <ul className="flex flex-col gap-2.5">
                  {COMPANY_LINKS.map((link) => (
                    <li key={link.label}>
                      <FooterLink href={link.href} external={link.external}>
                        {link.label}
                      </FooterLink>
                    </li>
                  ))}
                  {router.pathname === '/products/[id]' && router.query.id && (
                    <li>
                      <FooterLink href={`/report/products/${router.query.id}`}>
                        Report product
                      </FooterLink>
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 flex flex-col gap-4 border-t border-border pt-6 sm:mt-12 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-1">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sky-500/10 hover:text-sky-600"
                >
                  <social.icon size={16} />
                </a>
              ))}
              <a
                href="mailto:support@deshop.space"
                aria-label="Email"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-sky-500/10 hover:text-sky-600"
              >
                <Mail size={16} />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>© {new Date().getFullYear()} deshop.space</span>
              {LEGAL_LINKS.map((link) => (
                <span key={link.label} className="inline-flex items-center gap-3">
                  <span className="text-border" aria-hidden>
                    ·
                  </span>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </span>
              ))}
            </div>

            <div className="md:shrink-0">
              <LanguageSwitcher />
            </div>
          </div>

          <p className="mt-5 max-w-4xl text-[11px] leading-relaxed text-muted-foreground/90">
            DESHOP is a marketplace for digital products with crypto checkout. Orders typically
            require on-chain payment, seller payment confirmation, and seller completion before
            they are marked done — no physical shipping. Trading and payments involve risk. See
            our{' '}
            <Link
              href="/docs/terms-and-conditions"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Terms of Service
            </Link>{' '}
            &{' '}
            <Link
              href="/docs/privacy-policy"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </footer>

      <BackToTop />
    </>
  )
}

export default HomeFooter
