import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { CHAINIDS } from '@/packages/constants'
import { useCallback, useEffect, useState } from 'react'
import { useFiatDisplay } from '@/hooks/useDisplayCurrency'
import { OmitMiddleString } from '@/utils/strings'
import { useOrderById } from '@/hooks/queries/useOrder'
import {
  FindChainNamesByChainids,
  GetBlockchainAddressUrlByChainIds,
  GetBlockchainTxUrlByChainIds,
} from '@/utils/web3'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  ShoppingBag,
  User,
  Mail,
  Receipt,
  Package,
  Coins,
  ArrowRight,
  Clock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader,
  AlertCircle,
  CreditCard,
  Wallet,
  Ban,
  LogIn,
  ArrowRightLeft,
  Radar,
  CalendarDays,
  Sparkles,
  RotateCcw,
} from 'lucide-react'
import { useAIOrderHelp } from '@/hooks/queries/useAI'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import type { LucideIcon } from 'lucide-react'
import {
  isPartialRefundStatus,
  REFUNDED_STATUSES,
  VOIDED_STATUSES,
} from '@/utils/paymentStatus'
import { deriveOrderProgress } from '@/utils/orderProgress'
import OrderFlowStepper from '@/components/Order/OrderFlowStepper'
import PaymentCountdown from '@/components/Payment/PaymentCountdown'
import ContactSellerButton from '@/components/Chat/ContactSellerButton'
import {
  hasOnChainHash,
  listDetectedPaymentTxs,
  pickPaymentTransaction,
  pickPendingPaymentSession,
} from '@/utils/paymentTx'
import type { TransactionType } from '@/utils/types'
import { CANCEL_REASON_TYPE } from '@/packages/constants/market'
import { useConfirmReceipt } from '@/hooks/queries/useOrderActions'
import RequestRefundDialog from '@/components/Dialog/RequestRefundDialog'

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 border-b border-dashed border-border py-2 last:border-0">
    <span className="shrink-0 text-sm text-muted-foreground">{label}</span>
    <div className="text-right text-sm font-semibold">{children}</div>
  </div>
)

const ChainLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    target="_blank"
    className="flex items-center gap-1 font-mono text-xs text-sky-500 hover:underline"
  >
    {label}
    <ExternalLink className="h-3 w-3" />
  </Link>
)

type StepState = 'done' | 'active' | 'pending'

const StatusBadge = ({ state, doneText = 'Complete' }: { state: StepState; doneText?: string }) => {
  if (state === 'done') {
    return (
      <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        {doneText}
      </span>
    )
  }
  if (state === 'active') {
    return (
      <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-600">
        Action needed
      </span>
    )
  }
  return (
    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
      Waiting
    </span>
  )
}

const PublicStatusBadge = ({ done }: { done: boolean }) =>
  done ? (
    <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
      Complete
    </span>
  ) : (
    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
      Pending
    </span>
  )

const txStatusMap: Record<string, { label: string; icon: LucideIcon; className: string }> = {
  pending: { label: 'Pending', icon: Loader, className: 'text-sky-500' },
  failure: { label: 'Failure', icon: XCircle, className: 'text-destructive' },
  success: { label: 'Success', icon: CheckCircle2, className: 'text-emerald-500' },
  error: { label: 'Error', icon: AlertCircle, className: 'text-destructive' },
}

const financialBadge = (status: string) => {
  const s = status.toLowerCase()
  if (VOIDED_STATUSES.includes(s)) {
    return 'border-destructive/20 bg-destructive/10 text-destructive'
  }
  if (REFUNDED_STATUSES.includes(s)) {
    return 'border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400'
  }
  if (s === 'paid') {
    return 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600'
  }
  if (s === 'authorized' || s === 'pending') {
    return 'border-sky-500/20 bg-sky-500/10 text-sky-600'
  }
  return 'border-border bg-muted text-muted-foreground'
}

const SectionTitle = ({ icon: Icon, title }: { icon: LucideIcon; title: string }) => (
  <div className="mb-1 mt-2 flex items-center gap-2">
    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
      <Icon className="h-4 w-4" />
    </div>
    <h3 className="text-sm font-semibold">{title}</h3>
  </div>
)

function formatDateTime(ms?: number) {
  if (!ms || ms <= 0) return null
  return new Date(ms).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function TransactionBlockchainBlock({
  tx,
  currency,
  showGateway,
}: {
  tx: TransactionType
  currency: string
  showGateway: boolean
}) {
  const listing = String(tx.currency || currency || 'USD')
  const money = useFiatDisplay({ fromCurrencies: [listing] })
  const bc = tx.blockchain
  const txStatus = txStatusMap[tx.transaction_status || 'pending']
  if (!bc) return null

  return (
    <div className="space-y-2">
      <InfoRow label="Fiat amount">{money.format(tx.amount, listing)}</InfoRow>
      {showGateway && tx.gateway ? <InfoRow label="Gateway">{tx.gateway}</InfoRow> : null}
      {showGateway && tx.message ? <InfoRow label="Message">{tx.message}</InfoRow> : null}
      <InfoRow label="Status">
        {txStatus && (
          <div className={cn('flex items-center gap-1', txStatus.className)}>
            <txStatus.icon className="h-4 w-4" />
            <span>{txStatus.label}</span>
          </div>
        )}
      </InfoRow>
      {tx.transaction_model && (
        <InfoRow label="Model">
          <span className="capitalize">{tx.transaction_model}</span>
        </InfoRow>
      )}
      <InfoRow label="Network">{FindChainNamesByChainids(bc.chain_id)}</InfoRow>
      {bc.token && (
        <InfoRow label="Token">
          <span className="inline-flex items-center gap-1">
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            {bc.token}
          </span>
        </InfoRow>
      )}
      {bc.crypto_amount && (
        <InfoRow label="Crypto amount">
          <span className="tabular-nums text-sky-600">
            {bc.crypto_amount} {bc.token}
          </span>
        </InfoRow>
      )}
      {bc.rate && (
        <InfoRow label="Exchange rate">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>1 {bc.token}</span>
            <ArrowRight className="h-3 w-3" />
            <span className="font-semibold text-foreground">
              {bc.rate} {String(tx.currency || currency)}
            </span>
          </div>
        </InfoRow>
      )}
      {bc.hash ? (
        <InfoRow label="Tx hash">
          <ChainLink
            href={GetBlockchainTxUrlByChainIds(bc.chain_id as CHAINIDS, String(bc.hash))}
            label={OmitMiddleString(String(bc.hash))}
          />
        </InfoRow>
      ) : null}
      {bc.from_address ? (
        <InfoRow label="From">
          <ChainLink
            href={GetBlockchainAddressUrlByChainIds(
              bc.chain_id as CHAINIDS,
              String(bc.from_address)
            )}
            label={OmitMiddleString(String(bc.from_address))}
          />
        </InfoRow>
      ) : null}
      {bc.to_address || bc.address ? (
        <InfoRow label="To">
          <ChainLink
            href={GetBlockchainAddressUrlByChainIds(
              bc.chain_id as CHAINIDS,
              String(bc.to_address || bc.address)
            )}
            label={OmitMiddleString(String(bc.to_address || bc.address))}
          />
        </InfoRow>
      ) : null}
      {bc.block_timestamp > 0 && (
        <InfoRow label="On-chain time">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {formatDateTime(Number(bc.block_timestamp))}
          </span>
        </InfoRow>
      )}
    </div>
  )
}

const OrderDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''

  const orderQuery = useOrderById(id, router.isReady && !!id)
  const confirmReceipt = useConfirmReceipt()
  const order = orderQuery.data
  const loading = orderQuery.isLoading || (orderQuery.isFetching && !order)
  const notFound = orderQuery.isError || (!loading && router.isReady && !!id && !order)

  const { uuid, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      uuid: state.uuid,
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
  const orderHelp = useAIOrderHelp()
  const [helpAnswer, setHelpAnswer] = useState('')
  const [helpSteps, setHelpSteps] = useState<string[]>([])

  useEffect(() => {
    if (orderQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (orderQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [orderQuery.isError, orderQuery.error, setSnackSeverity, setSnackMessage, setSnackOpen])

  const onPaymentWindowExpired = useCallback(() => {
    void orderQuery.refetch()
  }, [orderQuery])

  const [openRequestRefund, setOpenRequestRefund] = useState(false)

  const money = useFiatDisplay({ fromCurrencies: [order?.currency] })

  if (loading) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-24 rounded-2xl border border-border bg-muted" />
          <div className="h-48 rounded-2xl border border-border bg-muted" />
          <div className="h-32 rounded-2xl border border-border bg-muted" />
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">Loading order…</p>
      </div>
    )
  }

  if (notFound || !order) {
    return (
      <div className="container mx-auto max-w-md px-4 py-24 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <ShoppingBag className="h-9 w-9 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight">Order not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          No information was found about this order.
        </p>
      </div>
    )
  }

  const isSeller = isLogin && uuid === order.user_uuid
  const isBuyer = isLogin && uuid === order.customer_uuid
  const isParticipant = isSeller || isBuyer

  const isVoided = VOIDED_STATUSES.includes(order.financial_status)
  const isRefunded = REFUNDED_STATUSES.includes(order.financial_status)
  const isPartialRefund = isPartialRefundStatus(order.financial_status)
  const isClosed = isVoided || isRefunded

  const { paymentDone, orderDone } = deriveOrderProgress(order)

  const paymentState: StepState = paymentDone ? 'done' : isSeller ? 'active' : 'pending'
  const confirmState: StepState = orderDone
    ? 'done'
    : !paymentDone
      ? 'pending'
      : isSeller
        ? 'active'
        : 'pending'

  const pendingTx = pickPendingPaymentSession(order.transactions)
  const activeTx = pickPaymentTransaction(order.transactions)
  const detectedTxs = listDetectedPaymentTxs(order.transactions)
  const showPaymentDetails = !!(pendingTx || activeTx || detectedTxs.length > 0)
  const showCountdown = !paymentDone && !isClosed && order.financial_status === 'pending'
  // Only show the wallet for the chain chosen on the payment page.
  const selectedChainId = Number(
    (pendingTx || activeTx)?.blockchain?.chain_id ?? NaN
  )
  const sellerWallets = (order.wallets ?? []).filter(
    (w) =>
      !!w.address &&
      Number.isFinite(selectedChainId) &&
      Number(w.chain_id) === selectedChainId
  )

  const priceRows = [
    { label: 'Subtotal', value: order.sub_total_price, kind: 'add' as const },
    { label: 'Tax', value: order.total_tax, kind: 'add' as const },
    { label: 'Service fee', value: order.total_tip, kind: 'add' as const },
    { label: 'Discount', value: order.total_discounts, kind: 'discount' as const },
  ].filter(({ value }) => Number(value) > 0)

  const createdLabel = formatDateTime(Number(order.create_time))
  const updatedLabel = formatDateTime(Number(order.update_time))
  const cancelLabel = (() => {
    if (order.cancel_reason) return order.cancel_reason
    switch (order.cancel_reason_type) {
      case CANCEL_REASON_TYPE.PAYMENT_TIMEOUT:
        return 'Payment timeout'
      case CANCEL_REASON_TYPE.CUSTOMER:
        return 'Cancelled by buyer'
      case CANCEL_REASON_TYPE.MERCHANT:
        return 'Cancelled by seller'
      case CANCEL_REASON_TYPE.FRAUD:
        return 'Cancelled (fraud)'
      case CANCEL_REASON_TYPE.INVENTORY:
        return 'Cancelled (inventory)'
      default:
        return order.cancel_reason_type
          ? String(order.cancel_reason_type).replaceAll('_', ' ')
          : ''
    }
  })()

  const loginHref = {
    pathname: '/login',
    query: { redirect: router.asPath },
  }

  const renderActionArea = () => {
    if (!isParticipant) {
      if (!isLogin) {
        return (
          <Card className="rounded-2xl border-border bg-sky-500/10">
            <CardContent className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-foreground">Viewing as guest</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Sign in as the buyer or seller to see contact details and take actions.
                </p>
              </div>
              <Button
                asChild
                className="h-10 shrink-0 gap-2 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
              >
                <Link href={loginHref}>
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Link>
              </Button>
            </CardContent>
          </Card>
        )
      }
      return null
    }

    if (isClosed) {
      return (
        <Card className="rounded-2xl border-border bg-muted/40">
          <CardContent className="flex items-center gap-3 p-6">
            <Ban className="h-5 w-5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {isVoided ? 'This order has been cancelled' : 'This order has been refunded'}
              </p>
              {cancelLabel && (
                <p className="mt-1 text-xs text-muted-foreground">{cancelLabel}</p>
              )}
            </div>
          </CardContent>
        </Card>
      )
    }

    if (!paymentDone && isBuyer) {
      return (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            className="h-12 flex-1 gap-2 rounded-xl bg-sky-500 font-semibold text-white hover:bg-sky-600"
            onClick={() => {
              void router.push(`/payment/${order.order_id}`)
            }}
          >
            <CreditCard className="h-5 w-5" /> Go to Pay
          </Button>
        </div>
      )
    }

    if (!orderDone) {
      return (
        <Button variant="outline" className="h-12 font-medium" disabled>
          <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
          {!paymentDone
            ? 'Waiting for seller to confirm payment'
            : 'Waiting for seller to complete the order'}
        </Button>
      )
    }

    return null
  }

  return (
    <div className="container mx-auto flex max-w-2xl flex-col gap-4 px-4 py-8">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <Receipt className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                  Order #{order.order_id}
                </h1>
                <Badge
                  variant="outline"
                  className={cn('capitalize', financialBadge(order.financial_status))}
                >
                  {order.financial_status?.replaceAll('_', ' ') || 'unknown'}
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {money.format(order.total_price, order.currency)}
                {createdLabel ? ` · Created ${createdLabel}` : ''}
              </p>
            </div>
          </div>
          {showCountdown && (
            <PaymentCountdown
              order={order}
              onExpired={onPaymentWindowExpired}
              className="self-start"
            />
          )}
        </div>
      </div>

      <OrderFlowStepper current="order" />

      <Card className="rounded-2xl border-sky-500/20 bg-sky-500/[0.03]">
        <CardContent className="flex flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionTitle icon={Sparkles} title="AI order help" />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-xl"
              disabled={orderHelp.isPending}
              onClick={async () => {
                try {
                  const data = await orderHelp.mutateAsync({
                    order_id: String(order.order_id),
                  })
                  setHelpAnswer(data.answer || '')
                  setHelpSteps(data.next_steps || [])
                  if (!data.available) {
                    setSnackSeverity('error')
                    setSnackMessage(data.message || 'AI unavailable — showing basic guidance')
                    setSnackOpen(true)
                  }
                } catch (e) {
                  setSnackSeverity('error')
                  setSnackMessage(getErrorMessage(e, 'AI help failed — order page still works'))
                  setSnackOpen(true)
                }
              }}
            >
              {orderHelp.isPending ? (
                <Loader className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Explain this order
            </Button>
          </div>
          {helpAnswer ? (
            <div className="space-y-2 text-sm">
              <p className="leading-relaxed text-foreground">{helpAnswer}</p>
              {helpSteps.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {helpSteps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Optional — if AI is limited, this block stays quiet and checkout/delivery are unaffected.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border bg-card">
        <CardContent className="flex flex-col gap-3 p-6">
          <SectionTitle icon={Receipt} title="Order Status" />
          {isParticipant ? (
            <>
              <InfoRow label="Payment confirmed by seller">
                <StatusBadge state={paymentState} />
              </InfoRow>
              <InfoRow label="Order completed by seller">
                <StatusBadge state={confirmState} />
              </InfoRow>
            </>
          ) : (
            <>
              <InfoRow label="Payment">
                <PublicStatusBadge done={paymentDone} />
              </InfoRow>
              <InfoRow label="Order completed">
                <PublicStatusBadge done={orderDone} />
              </InfoRow>
            </>
          )}
          {(createdLabel || updatedLabel) && (
            <>
              <Separator className="my-1" />
              {createdLabel && (
                <InfoRow label="Created">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {createdLabel}
                  </span>
                </InfoRow>
              )}
              {updatedLabel && updatedLabel !== createdLabel && (
                <InfoRow label="Updated">
                  <span className="text-muted-foreground">{updatedLabel}</span>
                </InfoRow>
              )}
            </>
          )}
          {isClosed && cancelLabel && (
            <InfoRow label="Cancel reason">
              <span className="text-muted-foreground">{cancelLabel}</span>
            </InfoRow>
          )}
        </CardContent>
      </Card>

      {isSeller &&
      !order.delivered_at &&
      (order.events ?? []).some((ev) => ev.event_type === 'delivery_webhook_failed') ? (
        <Card className="rounded-2xl border-amber-500/30 bg-amber-500/5">
          <CardContent className="flex flex-col gap-2 p-6 text-sm">
            <p className="font-semibold text-foreground">Delivery webhook failed</p>
            <p className="text-xs text-muted-foreground">
              Automatic retries exhausted. Fulfill this order manually from Manage → Orders, or fix
              your webhook and wait for the next paid order. Check the timeline below for details.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {isParticipant && order.delivered_at ? (
        <Card className="rounded-2xl border-sky-500/30 bg-sky-500/5">
          <CardContent className="flex flex-col gap-3 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionTitle icon={Package} title="Delivery" />
              {order.delivery_url ? (
                <a
                  href={order.delivery_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 underline underline-offset-2 hover:text-sky-700"
                >
                  Open delivery link
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
            {order.delivery_note ? (
              <p className="whitespace-pre-wrap rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground">
                {order.delivery_note}
              </p>
            ) : null}
            {order.delivery_codes && order.delivery_codes.length > 0 ? (
              <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Delivered code{order.delivery_codes.length > 1 ? 's' : ''} ({order.delivery_codes.length})
                </p>
                <div className="space-y-1.5">
                  {order.delivery_codes.map((code, idx) => (
                    <div
                      key={`${code}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
                    >
                      <code className="break-all font-mono text-xs text-foreground">{code}</code>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 shrink-0 px-2.5 text-xs"
                        onClick={async () => {
                          await navigator.clipboard.writeText(code)
                          setSnackSeverity('success')
                          setSnackMessage('Code copied')
                          setSnackOpen(true)
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {order.delivery_file ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {order.delivery_file.file_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {Math.max(1, Math.round(order.delivery_file.file_size / 1024))} KB
                    {order.delivery_file.max_downloads > 0
                      ? ` · Downloads: ${order.delivery_file.download_count}/${order.delivery_file.max_downloads}`
                      : ` · Downloads: ${order.delivery_file.download_count}`}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0 rounded-xl"
                  onClick={async () => {
                    try {
                      const blob = (await axios.get(Http.order_delivery_file, {
                        params: { order_id: order.order_id },
                        responseType: 'blob',
                      })) as unknown as Blob
                      const url = URL.createObjectURL(blob)
                      const a = document.createElement('a')
                      a.href = url
                      a.download = order.delivery_file?.file_name || 'download'
                      document.body.appendChild(a)
                      a.click()
                      a.remove()
                      URL.revokeObjectURL(url)
                      await orderQuery.refetch()
                    } catch (e) {
                      setSnackSeverity('error')
                      setSnackMessage(getErrorMessage(e, 'Download failed'))
                      setSnackOpen(true)
                    }
                  }}
                >
                  Download file
                </Button>
              </div>
            ) : null}
            {isBuyer && !orderDone && !isClosed ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-xs text-muted-foreground">
                  Verify the delivered content above, then confirm receipt to complete this order.
                </p>
                <Button
                  size="sm"
                  className="gap-1.5 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600"
                  disabled={confirmReceipt.isPending}
                  onClick={async () => {
                    try {
                      await confirmReceipt.mutateAsync({ order_id: order.order_id })
                      await orderQuery.refetch()
                      setSnackSeverity('success')
                      setSnackMessage('Receipt confirmed — order completed')
                      setSnackOpen(true)
                    } catch (e) {
                      setSnackSeverity('error')
                      setSnackMessage(getErrorMessage(e, 'Could not confirm receipt'))
                      setSnackOpen(true)
                    }
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm receipt
                </Button>
              </div>
            ) : order.buyer_received_at ? (
              <p className="text-xs font-medium text-emerald-700">
                Buyer confirmed receipt.
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {isBuyer &&
      paymentDone &&
      !isRefunded &&
      !isVoided &&
      (!order.refund_status ||
        order.refund_status === 'declined' ||
        order.refund_status === 'partial' ||
        isPartialRefund) ? (
        <Card className="rounded-2xl border-orange-500/25 bg-orange-500/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {isPartialRefund ? 'Request remaining refund?' : 'Need a refund?'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Deshop is non-custodial — requesting a refund opens a ticket for the seller to settle
                on-chain. It does not move funds automatically.
                {isPartialRefund
                  ? ' A partial refund was already recorded; you can ask for the remainder.'
                  : ''}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="gap-1.5 rounded-xl"
              onClick={() => setOpenRequestRefund(true)}
            >
              <RotateCcw className="h-4 w-4" />
              {isPartialRefund ? 'Request remainder' : 'Request refund'}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {isParticipant && order.refund_status ? (
        <Card
          className={cn(
            'rounded-2xl',
            order.refund_status === 'refunded'
              ? 'border-emerald-500/30 bg-emerald-500/5'
              : order.refund_status === 'declined'
                ? 'border-red-500/30 bg-red-500/5'
                : 'border-orange-500/30 bg-orange-500/5'
          )}
        >
          <CardContent className="flex flex-col gap-2 p-6 text-sm">
            <p className="font-semibold text-foreground">
              {order.refund_status === 'refunded'
                ? 'Refund completed'
                : order.refund_status === 'partial' || isPartialRefund
                  ? 'Partial refund recorded · order still open'
                  : order.refund_status === 'declined'
                    ? 'Refund declined by seller'
                    : 'Refund in progress · waiting for seller response'}
            </p>
            {order.refund_amount ? (
              <p className="text-xs text-foreground">
                Amount: <span className="font-semibold tabular-nums">{order.refund_amount}</span>
                {order.currency ? ` ${order.currency}` : ''}
              </p>
            ) : null}
            {order.refund_tx_hash ? (
              <p className="font-mono text-xs text-muted-foreground break-all">
                Refund proof: {order.refund_tx_hash}
              </p>
            ) : null}
            {order.refund_note ? (
              <p className="whitespace-pre-wrap text-xs text-foreground">{order.refund_note}</p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <RequestRefundDialog
        orderId={Number(order.order_id)}
        openDialog={openRequestRefund}
        handleCloseDialog={async () => {
          setOpenRequestRefund(false)
          await orderQuery.refetch()
        }}
      />

      {isParticipant && order.events && order.events.length > 0 ? (
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-3 p-6">
            <SectionTitle icon={Clock} title="Order Timeline" />
            <ol className="relative ml-2 space-y-3 border-l border-border pl-4">
              {order.events.map((ev, idx) => (
                <li key={`${ev.event_type}-${ev.create_time}-${idx}`} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-sky-500 ring-4 ring-background" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold capitalize text-foreground">
                      {ev.event_type.replace(/_/g, ' ')}
                      <span className="ml-1.5 font-normal text-muted-foreground">
                        ({ev.actor_role})
                      </span>
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(Number(ev.create_time)).toLocaleString()}
                    </span>
                  </div>
                  {ev.message ? (
                    <p className="mt-0.5 whitespace-pre-wrap text-xs text-muted-foreground">
                      {ev.message}
                    </p>
                  ) : null}
                  {ev.meta ? (
                    <p className="mt-0.5 break-all font-mono text-[11px] text-sky-600">{ev.meta}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-2 p-5">
            <SectionTitle icon={User} title="Buyer" />
            <div className="flex items-center gap-3 py-1">
              <Avatar className="h-10 w-10 border border-border">
                <AvatarImage
                  src={GetAbosolutePathByRelative(order.customer_avatar_url, 'avatar')}
                />
                <AvatarFallback className="bg-sky-500/15 text-sky-600">
                  {order.customer_username?.[0]?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/profile/${order.customer_username}`}
                  className="truncate font-semibold text-sky-500 hover:underline"
                >
                  {order.customer_username}
                </Link>
                {isParticipant && order.customer_email ? (
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {order.customer_email}
                  </p>
                ) : null}
              </div>
              {isSeller ? (
                <ContactSellerButton peerUuid={order.customer_uuid} label="Message" />
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-2 p-5">
            <SectionTitle icon={User} title="Seller" />
            <div className="flex items-center gap-3 py-1">
              <Avatar className="h-10 w-10 border border-border">
                <AvatarImage src={GetAbosolutePathByRelative(order.user_avatar_url, 'avatar')} />
                <AvatarFallback className="bg-sky-500/15 text-sky-600">
                  {order.username?.[0]?.toUpperCase() || '?'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/profile/${order.username}`}
                  className="truncate font-semibold text-sky-500 hover:underline"
                >
                  {order.username}
                </Link>
                {isParticipant && order.user_email ? (
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {order.user_email}
                  </p>
                ) : null}
              </div>
              {isBuyer ? (
                <ContactSellerButton peerUuid={order.user_uuid} label="Message" />
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      {isParticipant && sellerWallets.length > 0 && (
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-2 p-6">
            <SectionTitle icon={Wallet} title="Seller wallets" />
            {sellerWallets.map((w, i) => (
              <InfoRow key={i} label={w.chain_name || `Chain ${w.chain_id}`}>
                <ChainLink
                  href={GetBlockchainAddressUrlByChainIds(
                    w.chain_id as CHAINIDS,
                    w.address
                  )}
                  label={OmitMiddleString(w.address)}
                />
              </InfoRow>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border-border bg-card">
        <CardContent className="flex flex-col gap-2 p-6">
          <SectionTitle icon={Coins} title="Pricing" />
          {priceRows.map(({ label, value, kind }) => (
            <InfoRow key={label} label={label}>
              <span className={kind === 'discount' ? 'text-emerald-600' : undefined}>
                {kind === 'discount' ? '−' : ''}
                {money.format(value, order.currency)}
              </span>
            </InfoRow>
          ))}
          <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm font-bold">Total</span>
            <span className="text-lg font-bold text-sky-600">
              {money.format(order.total_price, order.currency)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-border bg-card">
        <CardContent className="flex flex-col gap-4 p-6">
          <SectionTitle icon={Package} title="Order items" />
          {order.items?.map((item, i) => (
            <Link
              key={i}
              href={`/products/${item.slug || item.product_id}`}
              className="flex items-center gap-3 transition-opacity hover:opacity-80"
            >
              <RemoteImage
                src={GetAbosolutePathByRelative(item.image)}
                alt={item.title || 'product'}
                width={64}
                height={64}
                className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 text-sm font-semibold">{item.title}</p>
                {item.option ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.option}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold tabular-nums">
                  {money.format(item.price, order.currency)}
                </p>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>

      {showPaymentDetails && (
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-3 p-6">
            <SectionTitle icon={ArrowRightLeft} title="Payment details" />
            {!paymentDone && !isClosed && pendingTx?.blockchain && (
              <p className="mb-1 text-xs text-muted-foreground">
                Payment session locked from the platform rate feed. Complete payment before the
                window expires.
              </p>
            )}
            {isClosed && !paymentDone && (
              <p className="mb-1 text-xs text-muted-foreground">
                Historical payment session for this order (no longer payable).
              </p>
            )}
            {(paymentDone ? activeTx : pendingTx || activeTx) && (
              <TransactionBlockchainBlock
                tx={(paymentDone ? activeTx : pendingTx || activeTx)!}
                currency={order.currency}
                showGateway={isParticipant}
              />
            )}
            {!paymentDone && !isClosed && isBuyer && pendingTx && (
              <Button
                className="mt-2 h-11 rounded-xl bg-sky-500 hover:bg-sky-600"
                onClick={() => void router.push(`/payment/${order.order_id}`)}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                Continue to payment
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {detectedTxs.length > 0 && (
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col gap-3 p-6">
            <SectionTitle icon={Radar} title="Detected on-chain payments" />
            <p className="text-xs text-muted-foreground">
              Transfers matched by the platform watcher or a pasted transaction ID.
            </p>
            {detectedTxs.map((detected) => {
              const d = detected.blockchain
              return (
                <div
                  key={detected.transaction_id}
                  className="rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600">
                      {detected.transaction_status}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {detected.transaction_model}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {FindChainNamesByChainids(d.chain_id)}
                    </span>
                  </div>
                  <p className="text-sm font-semibold tabular-nums">
                    {d.crypto_amount} {d.token}
                    {d.rate ? (
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        @ 1 {d.token} ≈ {d.rate} {String(detected.currency || order.currency)}
                      </span>
                    ) : null}
                  </p>
                  {d.hash && (
                    <div className="mt-2">
                      <ChainLink
                        href={GetBlockchainTxUrlByChainIds(d.chain_id as CHAINIDS, d.hash)}
                        label={OmitMiddleString(d.hash)}
                      />
                    </div>
                  )}
                  {hasOnChainHash(detected) && d.block_timestamp > 0 && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateTime(d.block_timestamp)}
                    </p>
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {renderActionArea()}
    </div>
  )
}

export default OrderDetails
