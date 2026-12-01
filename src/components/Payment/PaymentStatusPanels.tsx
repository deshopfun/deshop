import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { GetBlockchainTxUrlByChainIds } from '@/utils/web3'
import { OmitMiddleString } from '@/utils/strings'
import type { TransactionType } from '@/utils/types'
import {
  Ban,
  CheckCircle2,
  Clock,
  ExternalLink,
  Share2,
  XCircle,
} from 'lucide-react'
import Link from 'next/link'
import { toUserMessage } from '@/utils/http/toUserMessage'

export function PaymentClosedPanel() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card px-6 py-16 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
        <Ban className="h-8 w-8 text-muted-foreground/60" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        This order is no longer available for payment
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The order has been cancelled or refunded. Contact support if you believe this is a mistake.
      </p>
      <Button asChild variant="outline" className="mt-6 rounded-xl">
        <Link href="/support">Contact support</Link>
      </Button>
    </div>
  )
}

type TxPanelProps = {
  tx: TransactionType
  chainName: string
  onShare?: () => void
  onRetry?: () => void
  changingMethod?: boolean
}

function TxDetailCard({
  tx,
  chainName,
  confirmations,
}: {
  tx: TransactionType
  chainName: string
  confirmations?: boolean
}) {
  return (
    <Card className="rounded-2xl border-border bg-card text-left">
      <CardContent className="space-y-4 p-5 sm:p-6">
        {confirmations &&
          typeof tx.blockchain.confirmations === 'number' &&
          typeof tx.blockchain.required_confirmations === 'number' && (
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-muted-foreground">Confirmations</span>
                <span className="font-medium text-foreground">
                  {tx.blockchain.confirmations} / {tx.blockchain.required_confirmations}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      (tx.blockchain.confirmations / tx.blockchain.required_confirmations) * 100
                    )}%`,
                  }}
                />
              </div>
              <Separator className="mt-4" />
            </div>
          )}

        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted-foreground">Amount</span>
          <span className="font-medium text-foreground">
            {tx.blockchain?.crypto_amount} {tx.blockchain?.token}
          </span>
        </div>
        {tx.amount && (
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Fiat</span>
            <span className="font-medium text-foreground">
              {tx.amount} {String(tx.currency || '')}
            </span>
          </div>
        )}
        {tx.blockchain?.rate && (
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Rate</span>
            <span className="font-medium text-foreground">
              1 {tx.blockchain.token} ≈ {tx.blockchain.rate} {String(tx.currency || 'USD')}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-3 text-sm">
          <span className="text-muted-foreground">Blockchain</span>
          <span className="font-medium text-foreground">{chainName}</span>
        </div>
        {tx.transaction_model && (
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Detection</span>
            <span className="font-medium capitalize text-foreground">{tx.transaction_model}</span>
          </div>
        )}
        {tx.blockchain?.hash && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="shrink-0 text-muted-foreground">Transaction</span>
            <a
              href={GetBlockchainTxUrlByChainIds(tx.blockchain.chain_id, tx.blockchain.hash)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-sky-600 hover:underline"
            >
              {OmitMiddleString(tx.blockchain.hash)}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function PaymentConfirmingPanel({ tx, chainName, onShare }: TxPanelProps) {
  return (
    <div className="mx-auto max-w-xl py-4 text-center sm:py-8">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/15 text-sky-600">
        <Clock className="h-8 w-8" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Confirming on-chain
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        We&apos;ve detected your transaction. Wait for network confirmations — no need to pay again.
      </p>

      <div className="mt-8">
        <TxDetailCard tx={tx} chainName={chainName} confirmations />
      </div>

      {onShare && (
        <Button variant="ghost" className="mt-5 rounded-xl" onClick={onShare}>
          <Share2 className="mr-1.5 h-4 w-4" />
          Share this payment
        </Button>
      )}
    </div>
  )
}

export function PaymentFailedPanel({
  tx,
  chainName,
  onRetry,
  changingMethod,
}: TxPanelProps) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center sm:py-10">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <XCircle className="h-8 w-8" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Payment failed
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {toUserMessage(
          tx.message,
          'This transaction could not be completed. Please try again.'
        )}
      </p>

      <div className="mt-8">
        <TxDetailCard tx={tx} chainName={chainName} />
      </div>

      {onRetry && (
        <Button
          className="mt-6 rounded-xl bg-sky-500 hover:bg-sky-600"
          onClick={onRetry}
          disabled={changingMethod}
        >
          {changingMethod ? 'Switching…' : 'Try a different payment method'}
        </Button>
      )}
    </div>
  )
}

type SuccessProps = {
  tx?: TransactionType
  chainName: string
  onShare?: () => void
}

export function PaymentSuccessPanel({ tx, chainName, onShare }: SuccessProps) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center sm:py-10">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Payment successful
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">Thank you for your purchase.</p>

      {tx && (
        <Card className="mt-8 rounded-2xl border-border bg-card text-left">
          <CardContent className="space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Status</span>
              <Badge className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600">
                Settled
              </Badge>
            </div>
            {tx.blockchain?.crypto_amount && (
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Paid</span>
                <span className="font-medium text-foreground">
                  {tx.blockchain.crypto_amount} {tx.blockchain.token}
                </span>
              </div>
            )}
            {tx.amount && (
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Fiat</span>
                <span className="font-medium text-foreground">
                  {tx.amount} {String(tx.currency || '')}
                </span>
              </div>
            )}
            {tx.blockchain?.rate && (
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Rate</span>
                <span className="font-medium text-foreground">
                  1 {tx.blockchain.token} ≈ {tx.blockchain.rate} {String(tx.currency || 'USD')}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">Blockchain</span>
              <span className="font-medium text-foreground">{chainName}</span>
            </div>
            {tx.transaction_model && (
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Detection</span>
                <span className="font-medium capitalize text-foreground">
                  {tx.transaction_model}
                </span>
              </div>
            )}
            {tx.blockchain?.hash && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="shrink-0 text-muted-foreground">Transaction</span>
                <a
                  href={GetBlockchainTxUrlByChainIds(tx.blockchain.chain_id, tx.blockchain.hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-sky-600 hover:underline"
                >
                  {OmitMiddleString(tx.blockchain.hash)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {onShare && (
          <Button variant="outline" className="rounded-xl" onClick={onShare}>
            <Share2 className="mr-1.5 h-4 w-4" />
            Share receipt
          </Button>
        )}
        <Button asChild className="rounded-xl bg-sky-500 hover:bg-sky-600">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  )
}
