import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Loader2,
  Mail,
  MessageCircle,
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const QUICK_LINKS = [
  { href: 'https://docs.deshop.space', label: 'Documentation', external: true },
  { href: '/docs/fees', label: 'Fees' },
  { href: '/docs/terms-and-conditions', label: 'Terms' },
  { href: 'https://deshop.instatus.com', label: 'Status', external: true },
]

const Support = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const canSubmit = name.trim() && email.trim() && subject.trim() && message.trim()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit || submitting) return
    setSubmitting(true)
    // Client-side mailto bridge until a backend ticket API exists
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      '',
      message.trim(),
    ].join('\n')
    const href = `mailto:support@deshop.space?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`
    window.location.href = href
    setTimeout(() => {
      setSubmitting(false)
      setSent(true)
    }, 600)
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
              Support Center
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Chat with us, email the team, or browse docs — we&apos;re here to help.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-2">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <CardTitle className="text-base">Live Chat</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-muted-foreground">
              Message sellers or open a conversation from your inbox.
            </p>
            <Button asChild className="w-full rounded-xl bg-sky-500 hover:bg-sky-600">
              <Link href="/chat">Start chat</Link>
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
              Send a detailed message — we typically reply within 24 hours.
            </p>
            <Button asChild variant="outline" className="w-full rounded-xl">
              <a href="mailto:support@deshop.space">Send email</a>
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
            <p className="text-3xl font-bold tracking-tight text-sky-600">2 hours</p>
            <Badge variant="secondary" className="mt-3 border-border">
              Mon – Sun, 9AM – 10PM
            </Badge>
          </CardContent>
        </Card>
      </div>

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
      </div>

      <Card className="rounded-2xl border-border bg-card">
        <CardHeader>
          <CardTitle className="text-lg">Have a question?</CardTitle>
          <p className="text-sm text-muted-foreground">
            Fill out the form below — we&apos;ll open your mail client with the message ready to
            send.
          </p>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <p className="font-semibold text-foreground">Mail client opened</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                If nothing opened, email us at{' '}
                <a
                  href="mailto:support@deshop.space"
                  className="font-medium text-sky-600 hover:underline"
                >
                  support@deshop.space
                </a>
                .
              </p>
              <Button
                variant="outline"
                className="mt-2 rounded-xl"
                onClick={() => {
                  setSent(false)
                  setMessage('')
                  setSubject('')
                }}
              >
                Send another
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

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground" htmlFor="support-subject">
                  Subject
                </label>
                <Input
                  id="support-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Order issue, Product question…"
                  className="rounded-xl"
                  required
                />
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
                  placeholder="Please describe your issue or question in detail…"
                  className="rounded-xl"
                  required
                />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={!canSubmit || submitting}
                className={cn(
                  'w-full rounded-xl bg-sky-500 hover:bg-sky-600',
                  (!canSubmit || submitting) && 'opacity-70'
                )}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Opening…
                  </>
                ) : (
                  'Send message'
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
