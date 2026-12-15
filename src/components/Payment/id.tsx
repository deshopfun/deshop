import { useCallback, useState } from 'react'
import { CHAINIDS, COINS } from '@/packages/constants'
import { useFiatDisplay } from '@/hooks/useDisplayCurrency'
import { useRouter } from 'next/router'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { FindChainNamesByChainids, FindTokenByChainIdsAndSymbol } from '@/utils/web3'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  ChevronLeft,
  CreditCard,
  Loader2,
  Lock,
  RotateCw,
  Share2,
  Wallet,
} from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryClient'
import {
  FAILED_STEP,
  useOrderPayment,
  usePastePaymentTxId,
  useRefreshLightningInvoice,
  useSelectPaymentMethod,
} from '@/hooks/queries/useOrder'
import {
  listDetectedPaymentTxs,
  pickPaymentTransaction,
  pickPendingPaymentSession,
} from '@/utils/paymentTx'
import { getPaymentExpireAt } from '@/utils/paymentExpire'
import PaymentStepper from './PaymentStepper'
import PaymentOrderSummary from './PaymentOrderSummary'
import PaymentMethodPicker from './PaymentMethodPicker'
import PaymentPendingPanel from './PaymentPendingPanel'
import PaymentCountdown from './PaymentCountdown'
import ChangeMethodDialog from './ChangeMethodDialog'
import {
  PaymentClosedPanel,
  PaymentConfirmingPanel,
  PaymentFailedPanel,
  PaymentSuccessPanel,
} from './PaymentStatusPanels'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const PaymentDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const queryClient = useQueryClient()

  const [uiActiveStep, setUiActiveStep] = useState<number | null>(null)
  const [expandedChain, setExpandedChain] = useState<string | null>(null)
  const [pasteTxId, setPasteTxId] = useState(false)
  const [txid, setTxid] = useState('')
  const [changingMethod, setChangingMethod] = useState(false)
  const [changeMethodOpen, setChangeMethodOpen] = useState(false)
  const [pendingSwitch, setPendingSwitch] = useState<{
    chainId: number
    coin: string
    label: string
  } | null>(null)
  const [manualRefreshing, setManualRefreshing] = useState(false)
  const [expired, setExpired] = useState(false)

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

  const orderQuery = useOrderPayment(id, router.isReady && !!id)
  const selectMethod = useSelectPaymentMethod(id)
  const pasteTx = usePastePaymentTxId(id)
  const refreshLightning = useRefreshLightningInvoice(id)
  const order = orderQuery.data?.order
  const blockchains = orderQuery.data?.blockchains ?? []
  const unmonitoredBlockchains = orderQuery.data?.unmonitoredBlockchains ?? []
  const sweep = orderQuery.data?.sweep
  const orderClosed = orderQuery.data?.orderClosed ?? false
  const loadError = orderQuery.isError

  const refreshOrder = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.order.detail(id) })
  }

  const onPaymentWindowExpired = useCallback(() => {
    setExpired(true)
    void queryClient.invalidateQueries({ queryKey: queryKeys.order.detail(id) })
  }, [queryClient, id])

  const onManualRefresh = async () => {
    setManualRefreshing(true)
    await refreshOrder()
    setSnackSeverity('success')
    setSnackMessage('Refresh successful')
    setSnackOpen(true)
    setManualRefreshing(false)
  }

  const applyPaymentMethod = async (chainId: number, coin: string) => {
    if (!order) return
    try {
      setChangingMethod(true)
      await selectMethod.mutateAsync({
        order_id: order.order_id,
        chain_id: chainId,
        coin,
      })
      setUiActiveStep(null)
      setPendingSwitch(null)
      setChangeMethodOpen(false)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to select payment method'))
      setSnackOpen(true)
    } finally {
      setChangingMethod(false)
    }
  }

  const onClickBlockchain = async (chainId: number, coin: string) => {
    if (!order) return
    const nextLabel = `${coin} on ${FindChainNamesByChainids(chainId) || `chain ${chainId}`}`
    const current = pickPendingPaymentSession(order.transactions)
    const sameMethod =
      current?.blockchain &&
      current.blockchain.chain_id === chainId &&
      current.blockchain.token === coin

    if (sameMethod) {
      setUiActiveStep(null)
      return
    }

    if (current?.blockchain?.address || current?.blockchain?.payment_request) {
      setPendingSwitch({ chainId, coin, label: nextLabel })
      setChangeMethodOpen(true)
      return
    }

    await applyPaymentMethod(chainId, coin)
  }

  const submitTxid = async (rawTxid: string, opts?: { softGuestFail?: boolean }) => {
    if (!order || !rawTxid.trim() || pasteTx.isPending) return

    try {
      await pasteTx.mutateAsync({
        order_id: order.order_id,
        txid: rawTxid.trim(),
      })
      setSnackSeverity('success')
      setSnackMessage('Transaction submitted')
      setSnackOpen(true)
      setPasteTxId(false)
      setTxid('')
      setUiActiveStep(null)
    } catch (e) {
      // Guests can still broadcast via wallet; chain watcher will pick it up.
      if (opts?.softGuestFail && !isLogin) {
        setSnackSeverity('success')
        setSnackMessage('Transaction sent. Waiting for on-chain detection…')
        setSnackOpen(true)
        return
      }
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to submit transaction'))
      setSnackOpen(true)
    }
  }

  const onClickPasteTxId = async () => {
    await submitTxid(txid)
  }

  const onWalletTxHash = async (hash: string) => {
    setTxid(hash)
    await submitTxid(hash, { softGuestFail: true })
  }

  const onClickChangeMethod = () => {
    setPendingSwitch(null)
    setChangeMethodOpen(true)
  }

  const confirmChangeMethod = async () => {
    if (pendingSwitch) {
      await applyPaymentMethod(pendingSwitch.chainId, pendingSwitch.coin)
      return
    }
    setChangeMethodOpen(false)
    setExpandedChain(null)
    setUiActiveStep(0)
  }

  const copyToClipboard = async (text: string, successMessage = 'Copied successfully') => {
    try {
      await navigator.clipboard.writeText(text)
      setSnackSeverity('success')
      setSnackMessage(successMessage)
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage('Copy failed, please copy manually')
      setSnackOpen(true)
    }
  }

  const onShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
    const shareData = {
      title: 'Payment details',
      text: `Payment for order #${order?.order_id ?? ''}`,
      url: shareUrl,
    }

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (e) {
        if (!(e instanceof Error && e.name === 'AbortError')) console.error(e)
      }
      return
    }

    await copyToClipboard(shareUrl, 'Payment link copied')
  }

  const listingCurrency = order?.currency || 'USD'
  const money = useFiatDisplay({ fromCurrencies: [listingCurrency] })

  if (loadError && !order) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card px-6 py-20 text-center">
        <p className="text-sm text-muted-foreground">Failed to load payment details.</p>
        <Button variant="outline" className="rounded-xl" onClick={() => void refreshOrder()}>
          <RotateCw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 py-2 sm:py-4">
        <div className="h-24 animate-pulse rounded-2xl border border-border bg-muted" />
        <div className="h-10 animate-pulse rounded-xl bg-muted" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted lg:col-span-8" />
          <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted lg:col-span-4" />
        </div>
        <div className="flex items-center justify-center gap-2 pt-4 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Loading payment…</span>
        </div>
      </div>
    )
  }

  const isBuyer = isLogin && uuid === order.customer_uuid
  const isSeller = isLogin && uuid === order.user_uuid
  const canChangeMethod = isBuyer || isSeller

  const transactions = order.transactions ?? []
  const activeTx = pickPaymentTransaction(transactions)
  const pendingTx = pickPendingPaymentSession(transactions)
  const detectedTxs = listDetectedPaymentTxs(transactions)

  const serverStep = orderQuery.data?.activeStep ?? 0
  let activeStep = uiActiveStep ?? serverStep
  // Strangers / non-participants cannot open the method picker.
  if (!canChangeMethod && pendingTx && activeStep === 0) {
    activeStep = Math.max(serverStep, 1)
  }

  const displayTx = activeStep === 1 ? pendingTx ?? activeTx : activeTx ?? pendingTx
  const showCountdown =
    !orderClosed &&
    (order.financial_status === 'pending' || order.financial_status === 'partially_paid')
  const paymentExpired =
    expired || (showCountdown && getPaymentExpireAt(order) <= Date.now())
  const hasDetectedPayment = detectedTxs.length > 0
  const currentMethodLabel = pendingTx?.blockchain
    ? `${pendingTx.blockchain.token} on ${
        FindChainNamesByChainids(pendingTx.blockchain.chain_id) ||
        `chain ${pendingTx.blockchain.chain_id}`
      }`
    : activeTx?.blockchain
      ? `${activeTx.blockchain.token} on ${
          FindChainNamesByChainids(activeTx.blockchain.chain_id) ||
          `chain ${activeTx.blockchain.chain_id}`
        }`
      : undefined

  const chainName = displayTx?.blockchain
    ? FindChainNamesByChainids(displayTx.blockchain.chain_id)
    : ''
  const token =
    displayTx?.blockchain && displayTx.blockchain.address
      ? FindTokenByChainIdsAndSymbol(
          displayTx.blockchain.chain_id as CHAINIDS,
          displayTx.blockchain.token as COINS
        )
      : undefined

  const getPaymentLink = () => {
    const bc = displayTx?.blockchain
    if (!bc) return ''
    if (bc.token === COINS.BTC_LN || bc.payment_request) {
      return bc.payment_request || ''
    }
    if (!bc.address) return ''
    const base = `${chainName}:${bc.address}`

    if (token?.isMainCoin) {
      return `${base}?amount=${bc.crypto_amount}`
    }

    return (
      `${base}?` +
      `token=${token?.contractAddress}&` +
      `amount=${bc.crypto_amount}`
    )
  }

  if (orderClosed) {
    return (
      <div className="mx-auto w-full max-w-6xl py-2 sm:py-4">
        <PaymentClosedPanel />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl py-2 sm:py-4">
      <div className="relative mb-6 overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:mb-8 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              {activeStep === 0 ? (
                <CreditCard className="h-5 w-5" />
              ) : (
                <Wallet className="h-5 w-5" />
              )}
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                {activeStep === 0
                  ? 'Choose payment method'
                  : activeStep === 1
                    ? 'Complete payment'
                    : activeStep === 2
                      ? 'Confirming payment'
                      : activeStep === FAILED_STEP
                        ? 'Payment failed'
                        : 'Payment complete'}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Order #{order.order_id}
                {order.total_price
                  ? ` · ${money.format(order.total_price, listingCurrency)}`
                  : ''}
              </p>
            </div>
          </div>
          {showCountdown && (
            <PaymentCountdown
              order={order}
              onExpired={onPaymentWindowExpired}
              className="self-start sm:self-center"
            />
          )}
        </div>
      </div>

      <PaymentStepper activeStep={activeStep} />

      {paymentExpired && showCountdown && (
        <Card className="mb-6 rounded-2xl border-destructive/30 bg-destructive/10">
          <CardContent className="space-y-3 p-6 text-center sm:p-8">
            <p className="text-base font-semibold text-foreground">Payment window expired</p>
            <p className="text-sm text-muted-foreground">
              This order must be paid within{' '}
              {Math.round(
                (order.payment_timeout_ms || getPaymentExpireAt(order) - Number(order.create_time)) /
                  3_600_000
              )}{' '}
              hour(s) of creation. It will be voided automatically — create a new order to try
              again.
            </p>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => void router.push(order.order_status_url || `/order/${order.order_id}`)}
            >
              View order
            </Button>
          </CardContent>
        </Card>
      )}

      {activeStep === 0 && !paymentExpired && canChangeMethod && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-8">
            {pendingTx?.blockchain?.address ? (
              <div className="mb-4 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
                <p className="font-semibold">
                  Current method: {currentMethodLabel}
                </p>
                <p className="mt-1 text-xs leading-relaxed opacity-90">
                  Choosing another coin recalculates the locked rate and deposit address. Confirm
                  before switching
                  {hasDetectedPayment
                    ? ' — a matched on-chain payment already exists for this order.'
                    : '.'}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 rounded-xl border-amber-500/30 bg-background/60"
                  onClick={() => setUiActiveStep(null)}
                >
                  Keep current method
                </Button>
              </div>
            ) : (
              <p className="mb-3 text-sm text-muted-foreground">
                Select a network, then pick the asset you want to pay with.
              </p>
            )}
            <PaymentMethodPicker
              blockchains={blockchains}
              unmonitoredBlockchains={unmonitoredBlockchains}
              monitoringMessage={sweep?.message}
              expandedChain={expandedChain}
              onToggleChain={setExpandedChain}
              onSelectCoin={onClickBlockchain}
            />
          </div>
          <div className="lg:col-span-4">
            <PaymentOrderSummary order={order} />
          </div>
        </div>
      )}

      {activeStep === 0 && !paymentExpired && !canChangeMethod && (
        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Lock className="h-5 w-5 text-muted-foreground" />
            </span>
            <p className="text-base font-semibold text-foreground">
              {pendingTx
                ? 'Loading payment details…'
                : 'Payment method not selected yet'}
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {pendingTx
                ? 'Preparing the locked rate and deposit address.'
                : 'Only the buyer or seller can choose the network and coin. Once selected, anyone with this link can pay.'}
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => void onManualRefresh()}
                disabled={manualRefreshing}
              >
                <RotateCw className={`mr-2 h-4 w-4 ${manualRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="ghost"
                className="rounded-xl"
                onClick={() => void router.push(`/order/${order.order_id}`)}
              >
                View order
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activeStep === 1 && displayTx && !paymentExpired && (
        <div className="mx-auto max-w-5xl">
          <div className="mb-5 flex items-center justify-between gap-2">
            {canChangeMethod ? (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl"
                onClick={onClickChangeMethod}
                disabled={changingMethod}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                {changingMethod ? 'Switching…' : 'Change method'}
              </Button>
            ) : (
              <p className="text-xs text-muted-foreground">
                Coin is locked for this payment link
              </p>
            )}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl"
                onClick={() => void onManualRefresh()}
                disabled={manualRefreshing}
                aria-label="Refresh status"
              >
                <RotateCw className={`h-4 w-4 ${manualRefreshing ? 'animate-spin' : ''}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl"
                onClick={() => void onShare()}
                aria-label="Share this payment"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {showCountdown && (
            <div className="mb-4 flex justify-center sm:hidden">
              <PaymentCountdown order={order} onExpired={onPaymentWindowExpired} />
            </div>
          )}

          <PaymentPendingPanel
            tx={displayTx}
            detectedTxs={detectedTxs}
            financialStatus={order.financial_status}
            paidCryptoAmount={order.paid_crypto_amount}
            remainingCryptoAmount={order.remaining_crypto_amount}
            paymentLink={getPaymentLink()}
            chainName={chainName}
            listingCurrency={listingCurrency}
            token={token}
            pasteTxId={pasteTxId}
            txid={txid}
            submittingTxid={pasteTx.isPending}
            onCopy={(text, message) => void copyToClipboard(text, message)}
            onTogglePaste={setPasteTxId}
            onTxidChange={setTxid}
            onSubmitTxid={() => void onClickPasteTxId()}
            onWalletTxHash={onWalletTxHash}
            refreshingLightning={refreshLightning.isPending}
            onRefreshLightning={() => {
              if (!order) return
              void refreshLightning
                .mutateAsync({ order_id: order.order_id })
                .then(() => {
                  setSnackSeverity('success')
                  setSnackMessage('Lightning invoice refreshed')
                  setSnackOpen(true)
                })
                .catch((e) => {
                  setSnackSeverity('error')
                  setSnackMessage(getErrorMessage(e, 'Failed to refresh invoice'))
                  setSnackOpen(true)
                })
            }}
          />
        </div>
      )}

      {activeStep === 2 && displayTx && (
        <PaymentConfirmingPanel
          tx={displayTx}
          chainName={chainName}
          onShare={() => void onShare()}
        />
      )}

      {activeStep === FAILED_STEP && displayTx && (
        <PaymentFailedPanel
          tx={displayTx}
          chainName={chainName}
          onRetry={canChangeMethod ? onClickChangeMethod : undefined}
          changingMethod={changingMethod}
        />
      )}

      {activeStep === 3 && (
        <PaymentSuccessPanel
          tx={displayTx}
          chainName={
            displayTx?.blockchain
              ? FindChainNamesByChainids(displayTx.blockchain.chain_id)
              : chainName
          }
          detectedTxs={detectedTxs}
          onShare={() => void onShare()}
        />
      )}

      <ChangeMethodDialog
        open={changeMethodOpen}
        onOpenChange={(open) => {
          setChangeMethodOpen(open)
          if (!open) setPendingSwitch(null)
        }}
        currentLabel={currentMethodLabel}
        nextLabel={pendingSwitch?.label}
        hasDetectedPayment={hasDetectedPayment}
        confirming={changingMethod}
        onConfirm={() => void confirmChangeMethod()}
      />
    </div>
  )
}

export default PaymentDetails
