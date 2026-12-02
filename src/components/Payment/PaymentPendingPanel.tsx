import { QRCodeSVG } from 'qrcode.react'
import WalletConnectButton from '@/components/Button/WalletConnectButton'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { CHAINIDS, COINS } from '@/packages/constants'
import { CURRENCYS } from '@/packages/constants/currency'
import { GetImgSrcByCrypto } from '@/utils/qrcode'
import type { TransactionType } from '@/utils/types'
import { estimateFiatFromCrypto } from '@/utils/paymentTx'
import {
  FindChainNamesByChainids,
  GetBlockchainTxUrlByChainIds,
  GetBlockchainAddressUrlByChainIds,
} from '@/utils/web3'
import { OmitMiddleString } from '@/utils/strings'
import {
  ArrowRightLeft,
  Copy,
  ExternalLink,
  Hash,
  Loader2,
  Network,
  Radar,
  Wallet,
} from 'lucide-react'

type TokenInfo = {
  contractAddress?: string
  decimals?: number
} | undefined

type Props = {
  tx: TransactionType
  detectedTxs: TransactionType[]
  paymentLink: string
  chainName: string
  currencyCode: string
  token: TokenInfo
  pasteTxId: boolean
  txid: string
  submittingTxid: boolean
  onCopy: (text: string, message?: string) => void
  onTogglePaste: (open: boolean) => void
  onTxidChange: (value: string) => void
  onSubmitTxid: () => void
  onWalletTxHash?: (hash: string) => void
}

function currencyLabel(currency: string) {
  return CURRENCYS.find((c) => c.name === currency)?.code ?? currency
}

function formatDetectedTime(ms?: number) {
  if (!ms || ms <= 0) return ''
  return new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function PaymentPendingPanel({
  tx,
  detectedTxs,
  paymentLink,
  chainName,
  currencyCode,
  token,
  pasteTxId,
  txid,
  submittingTxid,
  onCopy,
  onTogglePaste,
  onTxidChange,
  onSubmitTxid,
  onWalletTxHash,
}: Props) {
  const bc = tx.blockchain
  const fiatCurrency = String(tx.currency || 'USD')
  const fiatCode = currencyLabel(fiatCurrency) || currencyCode
  const rate = bc.rate?.trim()
  const cryptoAmount = bc.crypto_amount?.trim()
  const estimatedFiat = rate && cryptoAmount ? estimateFiatFromCrypto(cryptoAmount, rate) : null
  const networkLabel = chainName || FindChainNamesByChainids(bc.chain_id) || `Chain ${bc.chain_id}`

  const matchedPanel =
    detectedTxs.length > 0 ? (
      <Card className="rounded-2xl border-emerald-500/30 bg-emerald-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600">
              <Radar className="h-4 w-4" />
            </span>
            Matched on-chain payment
            {detectedTxs.length > 1 ? `s (${detectedTxs.length})` : ''}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            A transfer already matches this order. You do not need to paste a TxID again — wait for
            the seller to confirm payment.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {detectedTxs.map((detected) => {
            const d = detected.blockchain
            const detectedChain = FindChainNamesByChainids(d.chain_id) || `Chain ${d.chain_id}`
            const time = formatDetectedTime(d.block_timestamp)
            return (
              <div
                key={detected.transaction_id}
                className="rounded-xl border border-emerald-500/20 bg-card p-4 text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                  >
                    Matched · {detected.transaction_status}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {detected.transaction_model === 'auto' ? 'Watcher' : 'Pasted TxID'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{detectedChain}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-foreground">
                  {d.crypto_amount} {d.token}
                  {d.rate ? (
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      @ 1 {d.token} ≈ {d.rate} {String(detected.currency || fiatCurrency)}
                    </span>
                  ) : null}
                </p>
                {d.hash && (
                  <a
                    href={GetBlockchainTxUrlByChainIds(d.chain_id, d.hash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-sky-600 hover:underline"
                  >
                    {OmitMiddleString(d.hash)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {d.from_address && (
                  <a
                    href={GetBlockchainAddressUrlByChainIds(d.chain_id, d.from_address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block font-mono text-[11px] text-muted-foreground hover:text-sky-600"
                  >
                    From {OmitMiddleString(d.from_address)}
                  </a>
                )}
                {time && <p className="mt-1 text-[11px] text-muted-foreground">{time}</p>}
              </div>
            )
          })}
        </CardContent>
      </Card>
    ) : null

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-5 lg:gap-6">
      <div className="space-y-5 lg:col-span-3">
        {matchedPanel}

        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="p-6 text-center sm:p-8">
            {detectedTxs.length > 0 ? (
              <p className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                Payment already matched below. Only send again if the seller asks you to.
              </p>
            ) : null}
            <div className="mb-6 flex justify-center">
              <div className="rounded-2xl border border-border bg-[#ffffff] p-4 shadow-sm">
                <QRCodeSVG
                  value={paymentLink}
                  size={240}
                  imageSettings={{
                    src: GetImgSrcByCrypto(bc.token as COINS),
                    width: 48,
                    height: 48,
                    excavate: true,
                  }}
                />
              </div>
            </div>

            <p className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {cryptoAmount || '—'}{' '}
              <span className="text-sky-600">{bc.token}</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Send exactly this amount in a single transaction
            </p>

            {(tx.amount || estimatedFiat) && (
              <p className="mt-2 text-sm text-muted-foreground">
                Order total{' '}
                <span className="font-semibold text-foreground">
                  {fiatCode}
                  {tx.amount}
                </span>
                {estimatedFiat && estimatedFiat !== tx.amount ? (
                  <>
                    {' '}
                    · ≈ {fiatCode}
                    {estimatedFiat} at locked rate
                  </>
                ) : null}
              </p>
            )}

            <div className="mt-3 break-all rounded-xl border border-border bg-muted/40 px-3 py-2.5 font-mono text-xs text-muted-foreground">
              {bc.address}
            </div>

            <div className="mt-6 space-y-2.5">
              <Button
                onClick={() => onCopy(cryptoAmount || '', 'Amount copied')}
                className="h-11 w-full rounded-xl"
                variant="outline"
                disabled={!cryptoAmount}
              >
                <Copy className="mr-2 h-4 w-4" /> Copy amount
              </Button>

              <Button
                onClick={() => onCopy(bc.address, 'Address copied')}
                className="h-11 w-full rounded-xl"
                variant="outline"
              >
                <Copy className="mr-2 h-4 w-4" /> Copy address
              </Button>

              <a href={paymentLink} className="block md:hidden">
                <Button className="h-11 w-full rounded-xl" variant="outline">
                  <Wallet className="mr-2 h-4 w-4" /> Open in wallet app
                </Button>
              </a>

              <WalletConnectButton
                chainIds={bc.chain_id as CHAINIDS}
                address={bc.address}
                contractAddress={token?.contractAddress}
                decimals={token?.decimals}
                value={bc.crypto_amount}
                buttonSize="large"
                fullWidth
                onTxHash={onWalletTxHash}
              />
            </div>
          </CardContent>
        </Card>

      </div>

      <div className="space-y-5 lg:col-span-2">
        <Card className="rounded-2xl border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
                <ArrowRightLeft className="h-4 w-4" />
              </span>
              Conversion
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Locked when you selected this payment method via the platform rate service.
            </p>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Fiat amount</span>
              <span className="font-medium tabular-nums text-foreground">
                {fiatCode}
                {tx.amount || '—'}{' '}
                <span className="text-xs font-normal text-muted-foreground">{fiatCurrency}</span>
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Exchange rate</span>
              <span className="text-right font-medium tabular-nums text-foreground">
                {rate ? (
                  <>
                    1 {bc.token} ≈ {rate} {fiatCurrency}
                  </>
                ) : (
                  <span className="text-muted-foreground">Unavailable</span>
                )}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Crypto to send</span>
              <span className="font-semibold tabular-nums text-sky-600">
                {cryptoAmount || '—'} {bc.token}
              </span>
            </div>
            {estimatedFiat && (
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">≈ at locked rate</span>
                <span className="tabular-nums text-foreground">
                  {fiatCode}
                  {estimatedFiat}
                </span>
              </div>
            )}
            <Separator />
            <div className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <Network className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Network <span className="font-medium text-foreground">{networkLabel}</span>
                {bc.chain_id ? ` · chain ID ${bc.chain_id}` : ''}
                {token?.contractAddress ? ' · token contract payment' : ' · native coin'}
              </span>
            </div>
            {!rate || !cryptoAmount ? (
              <p className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                Rate or crypto amount is missing. Try changing the payment method to recalculate
                from the live platform price feed.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border bg-card">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
                <Hash className="h-4 w-4" />
              </span>
              <h3 className="font-semibold text-foreground">
                {detectedTxs.length > 0 ? 'TxID already matched' : 'Already paid?'}
              </h3>
            </div>

            {detectedTxs.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Matched payment details are shown on the left. Pasting another TxID is usually
                  unnecessary and can create duplicate records.
                </p>
                {!pasteTxId ? (
                  <Button
                    variant="ghost"
                    className="h-auto w-full justify-start rounded-xl px-0 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground"
                    onClick={() => onTogglePaste(true)}
                  >
                    Need to submit a different TxID anyway?
                  </Button>
                ) : (
                  <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-3">
                    <Input
                      placeholder="Enter TxID"
                      value={txid}
                      onChange={(e) => onTxidChange(e.target.value)}
                      disabled={submittingTxid}
                      className="rounded-xl font-mono text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 rounded-xl"
                        onClick={() => onTogglePaste(false)}
                        disabled={submittingTxid}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-1 rounded-xl bg-sky-500 hover:bg-sky-600"
                        onClick={onSubmitTxid}
                        disabled={submittingTxid || !txid.trim()}
                      >
                        {submittingTxid ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting…
                          </>
                        ) : (
                          'Submit'
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground">
                  Paste your transaction hash (TxID) if automatic detection has not picked it up
                  yet.
                </p>
                {pasteTxId ? (
                  <div className="space-y-3">
                    <Input
                      placeholder="Enter TxID"
                      value={txid}
                      onChange={(e) => onTxidChange(e.target.value)}
                      disabled={submittingTxid}
                      className="rounded-xl font-mono text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 rounded-xl"
                        onClick={() => onTogglePaste(false)}
                        disabled={submittingTxid}
                      >
                        Cancel
                      </Button>
                      <Button
                        className="flex-1 rounded-xl bg-sky-500 hover:bg-sky-600"
                        onClick={onSubmitTxid}
                        disabled={submittingTxid || !txid.trim()}
                      >
                        {submittingTxid ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting…
                          </>
                        ) : (
                          'Confirm'
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full rounded-xl"
                    onClick={() => onTogglePaste(true)}
                  >
                    Paste transaction ID
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
