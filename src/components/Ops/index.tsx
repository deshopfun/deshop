import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import {
  AlertTriangle,
  Archive,
  Ban,
  Clock,
  Headphones,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Ticket,
} from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useUserPresistStore, useSnackPresistStore } from '@/lib'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { isSpecialAccount } from '@/components/AccountBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import {
  useOpsBanUser,
  useOpsDelistProduct,
  useOpsLatePaymentAction,
  useOpsLatePayments,
  useOpsRelistProduct,
  useOpsReports,
  useOpsSummary,
  useOpsTickets,
  useOpsUnbanUser,
  useOpsUpdateTicket,
  type TicketStatus,
} from '@/hooks/queries/useOps'

type TabKey = 'tickets' | 'reports' | 'late' | 'moderate'

const TICKET_FILTERS: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'closed', label: 'Closed' },
  { value: 'synced', label: 'Synced' },
  { value: 'all', label: 'All' },
]

const TICKET_STATUSES = ['open', 'in_progress', 'closed', 'synced'] as const

function formatTime(ms?: number) {
  if (!ms) return '—'
  try {
    return new Date(ms).toLocaleString()
  } catch {
    return '—'
  }
}

const Ops = () => {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('tickets')
  const [ticketFilter, setTicketFilter] = useState<TicketStatus>('open')
  const [productId, setProductId] = useState('')
  const [productNote, setProductNote] = useState('')
  const [userTarget, setUserTarget] = useState('')
  const [userNote, setUserNote] = useState('')

  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
    }))
  )
  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const settingQuery = useUserSetting(isLogin)
  const canOps = isSpecialAccount(settingQuery.data?.account_type)
  const opsEnabled = Boolean(isLogin && canOps && !settingQuery.isLoading)

  const summaryQuery = useOpsSummary(opsEnabled)
  const ticketsQuery = useOpsTickets(ticketFilter, opsEnabled && tab === 'tickets')
  const reportsQuery = useOpsReports(opsEnabled && tab === 'reports')
  const lateQuery = useOpsLatePayments(opsEnabled && tab === 'late')

  const updateTicket = useOpsUpdateTicket()
  const delistProduct = useOpsDelistProduct()
  const relistProduct = useOpsRelistProduct()
  const banUser = useOpsBanUser()
  const unbanUser = useOpsUnbanUser()
  const lateAction = useOpsLatePaymentAction()

  const snack = (severity: 'success' | 'error', message: string) => {
    setSnackSeverity(severity)
    setSnackMessage(message)
    setSnackOpen(true)
  }

  const summaryCards = useMemo(
    () => [
      { label: 'Open tickets', value: summaryQuery.data?.open_tickets ?? 0, icon: Ticket },
      {
        label: 'In progress',
        value: summaryQuery.data?.in_progress_tickets ?? 0,
        icon: Headphones,
      },
      { label: 'Reports (7d)', value: summaryQuery.data?.reports_7d ?? 0, icon: AlertTriangle },
      {
        label: 'Late payments',
        value: summaryQuery.data?.late_payment_open ?? 0,
        icon: Clock,
      },
      { label: 'Banned users', value: summaryQuery.data?.banned_users ?? 0, icon: Ban },
      {
        label: 'Delisted products',
        value: summaryQuery.data?.delisted_products ?? 0,
        icon: Archive,
      },
    ],
    [summaryQuery.data]
  )

  if (!isLogin || settingQuery.isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Loading…</span>
      </div>
    )
  }

  if (!canOps) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Ops console</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page is only available to official and support accounts.
        </p>
        <Button className="mt-6 rounded-xl" variant="outline" onClick={() => void router.push('/')}>
          Back home
        </Button>
      </div>
    )
  }

  const runAction = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn()
      snack('success', ok)
    } catch (e) {
      snack('error', getErrorMessage(e, 'Action failed'))
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Ops console</h1>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
              {settingQuery.data?.account_type}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Triage support tickets, late payments, reports, and moderate listings or accounts.
          </p>
        </div>
        <Button
          variant="outline"
          className="rounded-xl"
          onClick={() => {
            void summaryQuery.refetch()
            void ticketsQuery.refetch()
            void reportsQuery.refetch()
            void lateQuery.refetch()
          }}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.label} className="rounded-2xl border-border/70 shadow-none">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{card.label}</p>
                  <p className="text-xl font-semibold tabular-nums">{card.value}</p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { key: 'tickets', label: 'Tickets' },
            { key: 'reports', label: 'Reports' },
            { key: 'late', label: 'Late payments' },
            { key: 'moderate', label: 'Moderate' },
          ] as const
        ).map((item) => (
          <Button
            key={item.key}
            variant={tab === item.key ? 'default' : 'outline'}
            className="rounded-xl"
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {tab === 'tickets' ? (
        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0 pb-3">
            <CardTitle className="text-base">Support tickets</CardTitle>
            <Select
              value={ticketFilter}
              onValueChange={(v) => setTicketFilter(v as TicketStatus)}
            >
              <SelectTrigger className="h-9 w-[160px] rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TICKET_FILTERS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="space-y-3">
            {ticketsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading tickets…
              </div>
            ) : ticketsQuery.isError ? (
              <p className="py-6 text-sm text-destructive">
                {getErrorMessage(ticketsQuery.error, 'Failed to load tickets')}
              </p>
            ) : (ticketsQuery.data?.items?.length ?? 0) === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No tickets in this filter.</p>
            ) : (
              ticketsQuery.data?.items.map((t) => (
                <div
                  key={t.ticket_no}
                  className="rounded-xl border border-border/70 p-4"
                >
                  <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{t.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.ticket_no} · {t.category} · {t.name} &lt;{t.email}&gt;
                        {t.external_id ? ` · ext ${t.external_id}` : ''}
                      </p>
                    </div>
                    <Badge variant="secondary" className="capitalize">
                      {t.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mb-3 whitespace-pre-wrap text-sm text-muted-foreground">
                    {t.message}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTime(t.create_time)}
                    </span>
                    <div className="ml-auto flex flex-wrap gap-2">
                      {TICKET_STATUSES.map((status) => (
                        <Button
                          key={status}
                          size="sm"
                          variant={t.status === status ? 'default' : 'outline'}
                          className="h-8 rounded-lg text-xs capitalize"
                          disabled={updateTicket.isPending || t.status === status}
                          onClick={() =>
                            void runAction(
                              () =>
                                updateTicket.mutateAsync({
                                  ticket_no: t.ticket_no,
                                  status,
                                }),
                              `Ticket marked ${status.replace('_', ' ')}`
                            )
                          }
                        >
                          {status.replace('_', ' ')}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      {tab === 'reports' ? (
        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reportsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading reports…
              </div>
            ) : reportsQuery.isError ? (
              <p className="py-6 text-sm text-destructive">
                {getErrorMessage(reportsQuery.error, 'Failed to load reports')}
              </p>
            ) : (reportsQuery.data?.items?.length ?? 0) === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No reports yet.</p>
            ) : (
              reportsQuery.data?.items.map((r) => (
                <div key={r.id} className="rounded-xl border border-border/70 p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="capitalize">
                      {r.report_type}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      by @{r.reporter_username || 'unknown'} · {formatTime(r.create_time)}
                    </span>
                  </div>
                  {r.report_type === 'product' ? (
                    <div className="mb-2 text-sm">
                      <Link
                        href={r.product_slug ? `/products/${r.product_slug}` : '#'}
                        className="font-medium underline-offset-2 hover:underline"
                      >
                        {r.product_title || `Product #${r.product_id}`}
                      </Link>
                      <span className="text-muted-foreground">
                        {' '}
                        · owner @{r.owner_username || '—'}
                        {r.moderation_delisted ? ' · delisted' : ''}
                        {r.owner_banned ? ' · owner banned' : ''}
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {r.product_id ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg"
                              disabled={delistProduct.isPending}
                              onClick={() => {
                                setProductId(String(r.product_id))
                                setTab('moderate')
                              }}
                            >
                              <Archive className="mr-1.5 h-3.5 w-3.5" />
                              Delist…
                            </Button>
                            {r.owner_username ? (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 rounded-lg"
                                onClick={() => {
                                  setUserTarget(r.owner_username || '')
                                  setTab('moderate')
                                }}
                              >
                                <Ban className="mr-1.5 h-3.5 w-3.5" />
                                Ban owner…
                              </Button>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="mb-2 text-sm">
                      Target @{r.target_username || '—'}
                      {r.target_banned ? (
                        <span className="text-muted-foreground"> · already banned</span>
                      ) : null}
                      <div className="mt-2">
                        {r.target_username ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-lg"
                            onClick={() => {
                              setUserTarget(r.target_username || '')
                              setTab('moderate')
                            }}
                          >
                            <Ban className="mr-1.5 h-3.5 w-3.5" />
                            Moderate user…
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  )}
                  {r.detail ? (
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">{r.detail}</p>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      {tab === 'late' ? (
        <Card className="rounded-2xl border-border/70 shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Late payments</CardTitle>
            <p className="text-xs text-muted-foreground">
              Funds that arrived after payment timeout. Force-reopen voided orders when inventory
              and settlement look correct, or mark resolved after manual review.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {lateQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading late payments…
              </div>
            ) : lateQuery.isError ? (
              <p className="py-6 text-sm text-destructive">
                {getErrorMessage(lateQuery.error, 'Failed to load late payments')}
              </p>
            ) : (lateQuery.data?.items?.length ?? 0) === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No late-payment events.</p>
            ) : (
              lateQuery.data?.items.map((ev) => (
                <div key={ev.event_id} className="rounded-xl border border-border/70 p-4">
                  <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">
                        {ev.order_id ? (
                          <Link
                            href={`/order/${ev.order_id}`}
                            className="underline-offset-2 hover:underline"
                          >
                            Order #{ev.order_id}
                          </Link>
                        ) : (
                          `Event #${ev.event_id}`
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ev.event_type.replaceAll('_', ' ')}
                        {ev.financial_status ? ` · ${ev.financial_status.replaceAll('_', ' ')}` : ''}
                        {ev.currency && ev.total_price
                          ? ` · ${ev.currency} ${ev.total_price}`
                          : ''}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        buyer @{ev.buyer_username || '—'} · seller @{ev.seller_username || '—'}
                      </p>
                    </div>
                    <Badge variant="secondary" className="capitalize">
                      {ev.event_type.replaceAll('_', ' ')}
                    </Badge>
                  </div>
                  {ev.message ? (
                    <p className="mb-3 whitespace-pre-wrap text-sm text-muted-foreground">
                      {ev.message}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">{formatTime(ev.create_time)}</span>
                    <div className="ml-auto flex flex-wrap gap-2">
                      {ev.can_force_reopen && ev.order_id ? (
                        <Button
                          size="sm"
                          className="h-8 rounded-lg text-xs"
                          disabled={lateAction.isPending}
                          onClick={() =>
                            void runAction(
                              () =>
                                lateAction.mutateAsync({
                                  order_id: ev.order_id!,
                                  action: 'force_reopen',
                                }),
                              'Order force-reopened'
                            )
                          }
                        >
                          <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                          Force reopen
                        </Button>
                      ) : null}
                      {ev.order_id &&
                      (ev.event_type === 'late_payment_blocked' ||
                        ev.event_type === 'late_payment_partial') ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-lg text-xs"
                          disabled={lateAction.isPending}
                          onClick={() =>
                            void runAction(
                              () =>
                                lateAction.mutateAsync({
                                  order_id: ev.order_id!,
                                  action: 'mark_resolved',
                                }),
                              'Marked resolved'
                            )
                          }
                        >
                          <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                          Mark resolved
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}

      {tab === 'moderate' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="rounded-2xl border-border/70 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Product moderation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="ops-product-id">
                  Product ID
                </label>
                <Input
                  id="ops-product-id"
                  className="h-10 rounded-xl"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  placeholder="Numeric product_id"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="ops-product-note">
                  Note
                </label>
                <Textarea
                  id="ops-product-note"
                  className="min-h-[80px] rounded-xl"
                  value={productNote}
                  onChange={(e) => setProductNote(e.target.value)}
                  placeholder="Optional reason shown to the seller"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  className="rounded-xl"
                  disabled={delistProduct.isPending || !productId.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        delistProduct.mutateAsync({
                          product_id: Number(productId),
                          note: productNote.trim() || undefined,
                        }),
                      'Product delisted'
                    )
                  }
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Delist
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl"
                  disabled={relistProduct.isPending || !productId.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        relistProduct.mutateAsync({
                          product_id: Number(productId),
                          note: productNote.trim() || undefined,
                        }),
                      'Product relisted'
                    )
                  }
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Relist
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/70 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Account moderation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="ops-user-target">
                  Username
                </label>
                <Input
                  id="ops-user-target"
                  className="h-10 rounded-xl"
                  value={userTarget}
                  onChange={(e) => setUserTarget(e.target.value)}
                  placeholder="@username without @"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="ops-user-note">
                  Note
                </label>
                <Textarea
                  id="ops-user-note"
                  className="min-h-[80px] rounded-xl"
                  value={userNote}
                  onChange={(e) => setUserNote(e.target.value)}
                  placeholder="Optional ban / restore reason"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  className={cn('rounded-xl')}
                  variant="destructive"
                  disabled={banUser.isPending || !userTarget.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        banUser.mutateAsync({
                          username: userTarget.replace(/^@/, '').trim(),
                          note: userNote.trim() || undefined,
                        }),
                      'User banned'
                    )
                  }
                >
                  <Ban className="mr-2 h-4 w-4" />
                  Ban
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl"
                  disabled={unbanUser.isPending || !userTarget.trim()}
                  onClick={() =>
                    void runAction(
                      () =>
                        unbanUser.mutateAsync({
                          username: userTarget.replace(/^@/, '').trim(),
                          note: userNote.trim() || undefined,
                        }),
                      'User unbanned'
                    )
                  }
                >
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Unban
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  )
}

export default Ops
