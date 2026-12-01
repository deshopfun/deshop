import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CHAINIDS } from '@/packages/constants'
import { OmitMiddleString } from '@/utils/strings'
import { TransactionType } from '@/utils/types'
import {
  FindChainNamesByChainids,
  GetBlockchainAddressUrlByChainIds,
  GetBlockchainTxUrlByChainIds,
} from '@/utils/web3'
import {
  listDetectedPaymentTxs,
  pickPendingPaymentSession,
} from '@/utils/paymentTx'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ExternalLink,
  Link2,
  ArrowRight,
  Coins,
  Clock,
  BarChart2,
  CheckCircle2,
  Database,
  Copy,
  Check,
  QrCode,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface DialogType {
  currency: string
  transactions: TransactionType[]
  openDialog: boolean
  handleCloseDialog: () => void | Promise<void>
  /** Optional: jump to payment when no on-chain records yet */
  onGoToPay?: () => void
  showGoToPay?: boolean
}

const InfoRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-4 border-b border-dashed border-border/70 py-2 last:border-0">
    <span className="shrink-0 text-sm text-muted-foreground">{label}</span>
    <div className="text-right text-sm font-medium">{children}</div>
  </div>
)

const ChainLink = ({ href, label }: { href: string; label: string }) => {
  if (!href || href === '#' || !label) {
    return <span className="font-mono text-xs text-muted-foreground">{label || '—'}</span>
  }
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-mono text-xs text-sky-600 transition-colors hover:text-sky-700 hover:underline"
    >
      {label}
      <ExternalLink className="h-3 w-3 shrink-0" />
    </Link>
  )
}

function statusBadge(status?: string) {
  const s = (status || '').toLowerCase()
  if (s === 'success') {
    return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700'
  }
  if (s.includes('fail') || s === 'error') {
    return 'border-destructive/25 bg-destructive/10 text-destructive'
  }
  if (s.includes('pending')) {
    return 'border-amber-500/25 bg-amber-500/10 text-amber-700'
  }
  return 'border-border bg-muted text-muted-foreground'
}

export default function BlockchainDialog({
  currency,
  transactions,
  openDialog,
  handleCloseDialog,
  onGoToPay,
  showGoToPay = false,
}: DialogType) {
  const [copied, setCopied] = useState<string | null>(null)

  const detected = useMemo(() => listDetectedPaymentTxs(transactions), [transactions])
  const pendingSession = useMemo(() => pickPendingPaymentSession(transactions), [transactions])

  const onOpenChange = (open: boolean) => {
    if (!open) void handleCloseDialog()
  }

  const copyText = async (value: string, key: string) => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      window.setTimeout(() => setCopied(null), 1500)
    } catch {
      // ignore
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg">
        <div className="shrink-0 bg-[linear-gradient(135deg,#0284c7,#38bdf8)] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <Database className="h-7 w-7" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">Blockchain records</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-sm text-white/85">
            {detected.length > 0
              ? `${detected.length} on-chain payment${detected.length !== 1 ? 's' : ''} found`
              : pendingSession
                ? 'Waiting for an on-chain payment'
                : 'No blockchain payments recorded yet'}
          </p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
          {pendingSession?.blockchain?.address ? (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
              <div className="mb-2 flex items-center gap-2">
                <QrCode className="h-4 w-4 text-amber-600" />
                <p className="text-sm font-semibold text-foreground">Payment session</p>
                <Badge
                  variant="outline"
                  className="rounded-md border-amber-500/30 bg-amber-500/10 text-[10px] text-amber-700"
                >
                  {pendingSession.transaction_status || 'pending'}
                </Badge>
              </div>
              <InfoRow label="Network">
                {FindChainNamesByChainids(pendingSession.blockchain.chain_id) || '—'}
              </InfoRow>
              <InfoRow label="Pay to">
                <div className="flex items-center justify-end gap-1.5">
                  <ChainLink
                    href={GetBlockchainAddressUrlByChainIds(
                      pendingSession.blockchain.chain_id as CHAINIDS,
                      String(pendingSession.blockchain.address)
                    )}
                    label={OmitMiddleString(String(pendingSession.blockchain.address))}
                  />
                  <button
                    type="button"
                    className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={() =>
                      void copyText(String(pendingSession.blockchain.address), 'payto')
                    }
                    aria-label="Copy address"
                  >
                    {copied === 'payto' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </InfoRow>
              {pendingSession.blockchain.crypto_amount ? (
                <InfoRow label="Expected">
                  <span className="font-bold">{pendingSession.blockchain.crypto_amount}</span>{' '}
                  <span className="text-muted-foreground">{pendingSession.blockchain.token}</span>
                </InfoRow>
              ) : null}
            </div>
          ) : null}

          {detected.length > 0 ? (
            <div className="flex flex-col gap-3">
              {detected.map((item, index) => {
                const bc = item.blockchain
                const chainId = bc.chain_id as CHAINIDS
                const conf =
                  typeof bc.confirmations === 'number' &&
                  typeof bc.required_confirmations === 'number'
                    ? `${bc.confirmations}/${bc.required_confirmations}`
                    : null
                return (
                  <div key={`${bc.hash}-${index}`} className="overflow-hidden rounded-xl border border-border">
                    <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <Link2 className="h-4 w-4 shrink-0 text-sky-600" />
                        <span className="truncate text-sm font-semibold">
                          {FindChainNamesByChainids(bc.chain_id) || `Chain ${bc.chain_id}`}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {item.select === 'true' ? (
                          <Badge className="gap-1 rounded-md bg-emerald-500/15 text-[10px] text-emerald-700 hover:bg-emerald-500/15">
                            <CheckCircle2 className="h-3 w-3" /> Selected
                          </Badge>
                        ) : null}
                        <Badge
                          variant="outline"
                          className={cn('rounded-md text-[10px]', statusBadge(item.transaction_status))}
                        >
                          {item.transaction_status || item.transaction_model || 'tx'}
                        </Badge>
                      </div>
                    </div>

                    <div className="px-4 py-2">
                      <InfoRow label="Tx Hash">
                        <div className="flex items-center justify-end gap-1.5">
                          <ChainLink
                            href={GetBlockchainTxUrlByChainIds(chainId, String(bc.hash || ''))}
                            label={OmitMiddleString(String(bc.hash || '—'))}
                          />
                          {bc.hash ? (
                            <button
                              type="button"
                              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                              onClick={() => void copyText(String(bc.hash), `hash-${index}`)}
                              aria-label="Copy hash"
                            >
                              {copied === `hash-${index}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          ) : null}
                        </div>
                      </InfoRow>

                      {bc.from_address ? (
                        <InfoRow label="From">
                          <ChainLink
                            href={GetBlockchainAddressUrlByChainIds(
                              chainId,
                              String(bc.from_address)
                            )}
                            label={OmitMiddleString(String(bc.from_address))}
                          />
                        </InfoRow>
                      ) : null}

                      {bc.to_address ? (
                        <InfoRow label="To">
                          <ChainLink
                            href={GetBlockchainAddressUrlByChainIds(chainId, String(bc.to_address))}
                            label={OmitMiddleString(String(bc.to_address))}
                          />
                        </InfoRow>
                      ) : null}

                      <InfoRow label="Token">
                        <div className="inline-flex items-center gap-1">
                          <Coins className="h-3.5 w-3.5 text-amber-500" />
                          {bc.token || '—'}
                        </div>
                      </InfoRow>

                      <InfoRow label="Amount">
                        <span className="font-bold">{bc.crypto_amount || '—'}</span>{' '}
                        <span className="text-muted-foreground">{bc.token}</span>
                      </InfoRow>

                      {bc.rate ? (
                        <InfoRow label="Rate">
                          <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <BarChart2 className="h-3.5 w-3.5" />
                            <span>1 {bc.token}</span>
                            <ArrowRight className="h-3 w-3" />
                            <span className="font-semibold text-foreground">
                              {bc.rate} {currency}
                            </span>
                          </div>
                        </InfoRow>
                      ) : null}

                      {conf ? (
                        <InfoRow label="Confirmations">
                          <span className="tabular-nums">{conf}</span>
                        </InfoRow>
                      ) : null}

                      {bc.block_timestamp > 0 ? (
                        <InfoRow label="Timestamp">
                          <div className="inline-flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {new Date(Number(bc.block_timestamp)).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </InfoRow>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : !pendingSession ? (
            <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Database className="h-7 w-7 text-muted-foreground/40" />
              </div>
              <p className="text-sm font-medium">No blockchain records</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                Payments appear here after a transfer is detected or a TxID is pasted.
              </p>
              {showGoToPay && onGoToPay ? (
                <Button
                  className="mt-1 h-9 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
                  onClick={() => {
                    void handleCloseDialog()
                    onGoToPay()
                  }}
                >
                  Go to pay
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter className="shrink-0 gap-2 border-t border-border px-6 py-4 sm:justify-between">
          {showGoToPay && onGoToPay && (detected.length > 0 || pendingSession) ? (
            <Button
              variant="outline"
              className="h-10 flex-1 rounded-xl"
              onClick={() => {
                void handleCloseDialog()
                onGoToPay()
              }}
            >
              Go to pay
            </Button>
          ) : (
            <span />
          )}
          <Button
            variant="outline"
            className="h-10 flex-1 rounded-xl"
            onClick={() => void handleCloseDialog()}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
