import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Headphones,
  Loader2,
  Mail,
  MessageSquareText,
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import {
  useCreateSupportTicket,
  type SupportCategory,
} from '@/hooks/queries/useSupport'
import { toUserMessage } from '@/utils/http/toUserMessage'

const QUICK_LINKS = [
  { href: 'https://docs.deshop.space', label: 'Documentation', external: true },
  { href: '/docs/fees', label: 'Fees' },
  { href: '/docs/terms-and-conditions', label: 'Terms' },
  { href: 'https://deshop.instatus.com', label: 'Status', external: true },
]

const CATEGORIES: { value: SupportCategory; label: string }[] = [
  { value: 'payment', label: 'Payment / on-chain' },
  { value: 'order', label: 'Order / delivery' },
  { value: 'wallet', label: 'Wallet setup' },
  { value: 'product', label: 'Product listing' },
  { value: 'account', label: 'Account' },
  { value: 'other', label: 'Other' },
]

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What should I do if a payment is stuck as pending?',
    a: 'Check your wallet first. If the on-chain transfer is still pending, raise the fee or wait for confirmation. If the transfer already succeeded but the order has not updated, paste the TxID on the payment page or contact the seller from the product page. You can also open a ticket below with the order ID and TxID.',
  },
  {
    q: 'What is the refund policy?',
    a: 'DeShop is non-custodial — funds go directly between buyer and seller. Refunds depend on the seller’s product policy, not a platform-held escrow. Review the product page before buying, and ask the seller if the policy is unclear.',
  },
  {
    q: 'How do I update a product that is already listed?',
    a: 'Open the product from Manage → Products (or the product page while signed in as the owner). You can edit details, pricing, variants, and status anytime. Major wallet changes should be double-checked before saving.',
  },
  {
    q: 'Where can I see fees?',
    a: 'Network fees are paid on-chain and vary by chain. Platform fee details are listed under Fees in the docs. Prefer lower-fee networks when the seller supports them.',
  },
  {
    q: 'How long does support take to reply?',
    a: 'We typically reply by email within 24 hours. Include your order ID, username, and any TxID so we can investigate faster.',
  },
]

const Support = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [category, setCategory] = useState<SupportCategory>('payment')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [ticketNo, setTicketNo] = useState('')
  const [error, setError] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )

  const userSettingQuery = useUserSetting(isLogin)
  const createTicket = useCreateSupportTicket()

  useEffect(() => {
    const profile = userSettingQuery.data
    if (!profile) return
    if (!email && profile.email) setEmail(profile.email)
    if (!name && profile.username) setName(profile.username)
  }, [userSettingQuery.data, email, name])

  const canSubmit =
    name.trim() &&
    email.trim() &&
    subject.trim().length >= 3 &&
    message.trim().length >= 10 &&
    !!category

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit || createTicket.isPending) return
    setError('')
    try {
      const result = await createTicket.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        category,
        subject: subject.trim(),
        message: message.trim(),
      })
      setTicketNo(result.ticket_no)
      setSubject('')
      setMessage('')
    } catch (err) {
      setError(toUserMessage((err as Error)?.message, 'Failed to submit support request'))
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Headphones className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Help Center
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Browse FAQs, check docs, or open a support ticket — we typically reply within 24 hours.
              Community chat is on{' '}
              <a
                href="https://discord.gg/RAqyy7wf2d"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-sky-600 underline-offset-2 hover:underline"
              >
                Discord
              </a>{' '}
              or{' '}
              <a
                href="https://t.me/deshop_support"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-sky-600 underline-offset-2 hover:underline"
              >
                Telegram
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-2">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Documentation</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Guides for fees, listings, payments, and platform policies.
            </p>
            <Button asChild className="w-full rounded-xl bg-sky-500 hover:bg-sky-600">
              <a href="https://docs.deshop.space" target="_blank" rel="noopener noreferrer">
                Open docs
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-2">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Mail className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Email Support</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Submit a ticket below or email us directly. Typical reply within 24 hours.
            </p>
            <Button asChild variant="outline" className="w-full rounded-xl">
              <a href="mailto:support@deshop.space">support@deshop.space</a>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-2">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Clock className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Usually within</p>
            <p className="text-3xl font-bold tracking-tight text-sky-600">24 hours</p>
            <Badge variant="secondary" className="mt-3 border-border">
              Mon – Sun
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Frequently asked questions</CardTitle>
          <p className="text-sm text-muted-foreground">
            Start here — most payment and listing questions are covered below.
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          {FAQS.map((item, index) => {
            const open = openFaq === index
            return (
              <div key={item.q} className="overflow-hidden rounded-xl border border-border">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : index)}
                >
                  <span className="text-sm font-semibold text-foreground">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                      open && 'rotate-180'
                    )}
                  />
                </button>
                {open ? (
                  <div className="border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </div>
                ) : null}
              </div>
            )
          })}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" />
          Quick links
        </span>
        {QUICK_LINKS.map((link) =>
          link.external ? (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground/90 transition-colors hover:border-sky-500/40 hover:text-sky-600"
            >
              {link.label}
              <ExternalLink className="h-3 w-3 opacity-60" />
            </a>
          ) : (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground/90 transition-colors hover:border-sky-500/40 hover:text-sky-600"
            >
              {link.label}
            </Link>
          )
        )}
        <Link
          href="/chat"
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground/90 transition-colors hover:border-sky-500/40 hover:text-sky-600"
        >
          <MessageSquareText className="h-3.5 w-3.5" />
          Message a seller
        </Link>
      </div>

      <Card className="rounded-2xl border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Open a support ticket</CardTitle>
          <p className="text-sm text-muted-foreground">
            Your request is saved to our support queue. We typically reply by email within 24 hours.
          </p>
        </CardHeader>
        <CardContent>
          {ticketNo ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <p className="font-semibold text-foreground">Ticket submitted</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Reference{' '}
                <span className="font-mono font-medium text-foreground">{ticketNo}</span>. A
                confirmation email is on the way; we typically reply within 24 hours at the address
                you provided.
              </p>
              <Button
                variant="outline"
                className="mt-2 rounded-xl"
                onClick={() => {
                  setTicketNo('')
                  setError('')
                }}
              >
                Submit another
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="support-name">
                    Name
                  </label>
                  <Input
                    id="support-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="support-email">
                    Email
                  </label>
                  <Input
                    id="support-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="support-category">
                    Category
                  </label>
                  <Select
                    value={category}
                    onValueChange={(v) => setCategory(v as SupportCategory)}
                  >
                    <SelectTrigger id="support-category" className="h-10 rounded-xl">
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="support-subject">
                    Subject
                  </label>
                  <Input
                    id="support-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Order not updating after payment"
                    className="rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground" htmlFor="support-message">
                  Message
                </label>
                <Textarea
                  id="support-message"
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include order ID, TxID, chain, and steps to reproduce if relevant…"
                  className="rounded-xl"
                  required
                />
                <p className="text-xs text-muted-foreground">At least 10 characters.</p>
              </div>

              {error ? <p className="text-sm text-red-600">{error}</p> : null}

              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit || createTicket.isPending}
                className={cn(
                  'w-full rounded-xl bg-sky-500 hover:bg-sky-600',
                  (!canSubmit || createTicket.isPending) && 'opacity-70'
                )}
              >
                {createTicket.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  'Submit ticket'
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Support
