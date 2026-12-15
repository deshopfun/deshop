import BindAddressDialog from '@/components/Dialog/BindAddressDialog'
import LightningWallet from '@/components/Manage/LightningWallet'
import CurrencySwitcher from '@/components/Currency/CurrencySwitcher'
import { useSnackPresistStore } from '@/lib'
import Image from 'next/image'
import { BLOCKCHAINNAMES, CHAINIDS, COINS } from '@/packages/constants'
import { useEffect, useMemo, useState } from 'react'
import { OmitMiddleString } from '@/utils/strings'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Wallet, CheckCircle2, Plus, Star, Trash2, Pencil, RefreshCcw, Zap, Link2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ZoneSwitcher } from '@/components/Manage/ZoneSwitcher'
import { useShallow } from 'zustand/react/shallow'
import {
  useManageWallets,
  useUpdateWalletCoin,
  useUpdateWalletAddress,
  useDeleteWalletAddress,
  useWalletBalances,
  manageKeys,
} from '@/hooks/queries/useManage'
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency'
import { useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import type { WalletAddressType, WalletBalanceRowType } from '@/utils/types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

type DialogState = {
  open: boolean
  mode: 'create' | 'edit'
  chain: CHAINIDS
  addressId?: number
  address?: string
  label?: string
  isDefault?: boolean
}

function formatFiat(symbol: string, amount: string) {
  const n = Number(amount)
  if (!Number.isFinite(n)) return `${symbol}${amount || '0'}`
  return `${symbol}${n.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function trimAmount(amount: string) {
  const s = String(amount || '0')
  if (!s.includes('.')) return s
  return s.replace(/\.?0+$/, '') || '0'
}

const ManageWallet = () => {
  const [dialog, setDialog] = useState<DialogState>({
    open: false,
    mode: 'create',
    chain: CHAINIDS.BITCOIN,
  })
  const [pendingDelete, setPendingDelete] = useState<WalletAddressType | null>(null)
  const [zone, setZone] = useState<'lightning' | 'onchain'>('onchain')
  const queryClient = useQueryClient()
  const { currency, symbol } = useDisplayCurrency()
  const walletsQuery = useManageWallets()
  const balancesQuery = useWalletBalances(currency, true)
  const updateCoin = useUpdateWalletCoin()
  const updateAddress = useUpdateWalletAddress()
  const deleteAddress = useDeleteWalletAddress()
  const wallets = walletsQuery.data ?? []
  const loading = walletsQuery.isLoading
  const balanceRows = balancesQuery.data?.rows ?? []
  const totalFiat = balancesQuery.data?.total_fiat ?? '0'
  const fiatSymbol = balancesQuery.data?.currency_symbol || symbol

  const balancesByAddress = useMemo(() => {
    const map = new Map<string, WalletBalanceRowType[]>()
    for (const row of balanceRows) {
      const key = `${row.chain_id}:${row.address}`
      const list = map.get(key) ?? []
      list.push(row)
      map.set(key, list)
    }
    return map
  }, [balanceRows])

  const chainFiatTotal = useMemo(() => {
    const map = new Map<number, number>()
    for (const row of balanceRows) {
      const n = Number(row.fiat_balance)
      if (!Number.isFinite(n) || n <= 0) continue
      map.set(row.chain_id, (map.get(row.chain_id) || 0) + n)
    }
    return map
  }, [balanceRows])

  /** Aggregate qty + fiat per chain+coin (sum across receive addresses). */
  const balancesByChainCoin = useMemo(() => {
    const map = new Map<string, { amount: number; fiat: number }>()
    for (const row of balanceRows) {
      const key = `${row.chain_id}:${String(row.coin).toUpperCase()}`
      const amount = Number(row.amount)
      const fiat = Number(row.fiat_balance)
      const cur = map.get(key) ?? { amount: 0, fiat: 0 }
      if (Number.isFinite(amount) && amount > 0) cur.amount += amount
      if (Number.isFinite(fiat) && fiat > 0) cur.fiat += fiat
      map.set(key, cur)
    }
    return map
  }, [balanceRows])

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }
  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  useEffect(() => {
    if (walletsQuery.isError) {
      showError(
        (walletsQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletsQuery.isError, walletsQuery.error])

  const getWallet = (chainId: CHAINIDS) => wallets.find((w) => w.chain_id === chainId)

  const getAddresses = (chainId: CHAINIDS): WalletAddressType[] => {
    const wallet = getWallet(chainId)
    if (wallet?.addresses && wallet.addresses.length > 0) return wallet.addresses
    if (wallet?.address) {
      return [
        {
          address_id: 0,
          address: wallet.address,
          label: 'Primary',
          is_default: 'true',
        },
      ]
    }
    return []
  }

  const isCoinEnabled = (chainId: CHAINIDS, coinName: string) => {
    const wallet = getWallet(chainId)
    const addrs = getAddresses(chainId)
    if (addrs.length === 0) return false
    return !wallet?.disable_coin?.split(',').filter(Boolean).includes(coinName)
  }

  const onChangeCoin = async (chain: CHAINIDS, coin: COINS) => {
    try {
      const wallet = getWallet(chain)
      if (getAddresses(chain).length === 0) {
        showError('Add a receive address for this chain before enabling coins')
        return
      }
      const disableArray = (wallet?.disable_coin || '').split(',').filter(Boolean)
      const newDisableCoin = disableArray.includes(coin)
        ? disableArray.filter((c) => c !== coin).join(',')
        : [...disableArray, coin].join(',')

      await updateCoin.mutateAsync({
        chain_id: chain,
        disable_coin: newDisableCoin,
      })
      showSuccess('Updated successfully')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const handleCloseDialog = async () => {
    setDialog((prev) => ({ ...prev, open: false }))
    await queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
    await queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
  }

  const openCreate = (chainId: CHAINIDS) => {
    setDialog({
      open: true,
      mode: 'create',
      chain: chainId,
      isDefault: getAddresses(chainId).length === 0,
    })
  }

  const openEdit = (chainId: CHAINIDS, addr: WalletAddressType) => {
    setDialog({
      open: true,
      mode: 'edit',
      chain: chainId,
      addressId: addr.address_id,
      address: addr.address,
      label: addr.label,
      isDefault: addr.is_default === 'true',
    })
  }

  const onSetDefault = async (addr: WalletAddressType) => {
    if (!addr.address_id || addr.is_default === 'true') return
    try {
      await updateAddress.mutateAsync({
        address_id: addr.address_id,
        is_default: 'true',
        label: addr.label || '',
      })
      showSuccess('Default receive address updated')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const onDelete = async () => {
    const addr = pendingDelete
    if (!addr?.address_id) return
    try {
      await deleteAddress.mutateAsync({ address_id: addr.address_id })
      setPendingDelete(null)
      showSuccess('Receive address removed')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Wallet Setup</h3>
            <p className="text-xs text-muted-foreground">
              Multi-chain receive addresses, balances, and Lightning
            </p>
          </div>
        </div>
        <CurrencySwitcher compact />
      </div>

      <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Total balance
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              {balancesQuery.isLoading ? '…' : formatFiat(fiatSymbol, totalFiat)}
              <span className="ml-2 text-sm font-medium text-muted-foreground">{currency}</span>
            </p>
            {!!balancesQuery.data?.partial_errors && (
              <p className="mt-1 text-xs text-amber-700">
                Some chains could not be priced right now
              </p>
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5"
            disabled={balancesQuery.isFetching}
            onClick={() => void balancesQuery.refetch()}
          >
            <RefreshCcw className={cn('h-3.5 w-3.5', balancesQuery.isFetching && 'animate-spin')} />
            Refresh
          </Button>
        </CardContent>
      </Card>

      <ZoneSwitcher
        value={zone}
        onChange={setZone}
        options={[
          {
            id: 'onchain',
            label: 'On-chain',
            icon: Link2,
            accent: 'sky',
            description: 'Multi-chain receive addresses and coin toggles for payouts.',
          },
          {
            id: 'lightning',
            label: 'Lightning',
            icon: Zap,
            accent: 'amber',
            description: 'Lightning Network wallet for instant BTC payments.',
          },
        ]}
      />

      {zone === 'lightning' ? (
        <LightningWallet />
      ) : loading ? (
        <div className="flex flex-col gap-4" aria-busy>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : (
        BLOCKCHAINNAMES.map((item, index) => {
          const addresses = getAddresses(item.chainId)
          const hasAddress = addresses.length > 0
          const defaultAddr = addresses.find((a) => a.is_default === 'true') || addresses[0]
          const chainTotal = chainFiatTotal.get(item.chainId) || 0

          return (
            <Card key={index} className="overflow-hidden rounded-2xl border-border shadow-sm">
              <CardContent className="p-0">
                <div
                  className={cn(
                    'flex items-center justify-between border-b border-border px-5 py-4',
                    hasAddress ? 'bg-emerald-500/10' : 'bg-muted/40'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-xl',
                        hasAddress
                          ? 'bg-emerald-500/15 text-emerald-600'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {hasAddress ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Wallet className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.name}</p>
                      {hasAddress ? (
                        <p className="mt-0.5 text-xs text-emerald-600">
                          {addresses.length} receive address{addresses.length > 1 ? 'es' : ''}
                          {defaultAddr ? ` · default ${OmitMiddleString(defaultAddr.address)}` : ''}
                          {chainTotal > 0
                            ? ` · ${formatFiat(fiatSymbol, String(chainTotal))}`
                            : ''}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-muted-foreground">No receive address</p>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="h-8 gap-1.5 bg-sky-500 text-xs text-white hover:bg-sky-600"
                    onClick={() => openCreate(item.chainId)}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Address
                  </Button>
                </div>

                {hasAddress && (
                  <div className="border-b border-border bg-card/40 px-5 py-3">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Receive addresses
                    </p>
                    <div className="flex flex-col gap-2">
                      {addresses.map((addr) => {
                        const isDefault = addr.is_default === 'true'
                        const rows =
                          balancesByAddress.get(`${item.chainId}:${addr.address}`) ?? []
                        return (
                          <div
                            key={addr.address_id || addr.address}
                            className="rounded-xl border border-border px-3 py-2.5"
                          >
                            <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {addr.label || 'Untitled'}
                                </p>
                                {isDefault && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                    <Star className="h-3 w-3" />
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                                {OmitMiddleString(addr.address, 10)}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              {!isDefault && !!addr.address_id && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0 text-amber-600"
                                  title="Set as default"
                                  disabled={updateAddress.isPending}
                                  onClick={() => void onSetDefault(addr)}
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              {!!addr.address_id && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 w-8 p-0"
                                    title="Edit"
                                    onClick={() => openEdit(item.chainId, addr)}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-8 w-8 p-0 text-destructive"
                                    title="Remove"
                                    disabled={deleteAddress.isPending}
                                    onClick={() => setPendingDelete(addr)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </>
                              )}
                            </div>
                            </div>
                            {rows.length > 0 ? (
                              <div className="mt-2 flex flex-col gap-1 border-t border-border/70 pt-2">
                                {rows.map((row) => (
                                  <div
                                    key={`${row.coin}-${row.address_id || row.address}`}
                                    className="flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="font-medium text-foreground">
                                      {trimAmount(row.amount)} {row.coin}
                                    </span>
                                    <span className="text-muted-foreground">
                                      {formatFiat(fiatSymbol, row.fiat_balance)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : balancesQuery.isLoading || balancesQuery.isFetching ? (
                              <p className="mt-2 text-[11px] text-muted-foreground">Loading balance…</p>
                            ) : (
                              <p className="mt-2 text-[11px] text-muted-foreground">No balance yet</p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="divide-y divide-border">
                  {item.coins.map((coinItem, ci) => {
                    const enabled = isCoinEnabled(item.chainId, coinItem.name)
                    const bal = balancesByChainCoin.get(
                      `${item.chainId}:${String(coinItem.name).toUpperCase()}`
                    )
                    const hasBal = !!bal && (bal.amount > 0 || bal.fiat > 0)
                    return (
                      <div
                        key={ci}
                        className={cn(
                          'flex items-center justify-between gap-3 px-5 py-3 transition-colors',
                          (!hasAddress || !enabled) && 'opacity-50'
                        )}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
                            <Image
                              src={coinItem.icon}
                              alt={coinItem.name}
                              width={36}
                              height={36}
                              style={{ width: 'auto', height: 'auto' }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">{coinItem.name}</p>
                            <p
                              className={cn(
                                'mt-0.5 text-xs',
                                enabled ? 'text-emerald-600' : 'text-muted-foreground'
                              )}
                            >
                              {!hasAddress
                                ? 'Add receive address first'
                                : enabled
                                  ? 'Accepted'
                                  : 'Disabled'}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          {hasAddress && (
                            <div className="min-w-[5.5rem] text-right">
                              {balancesQuery.isLoading && !hasBal ? (
                                <p className="text-xs text-muted-foreground">…</p>
                              ) : (
                                <>
                                  <p className="text-sm font-semibold tabular-nums text-foreground">
                                    {formatFiat(fiatSymbol, String(bal?.fiat ?? 0))}
                                  </p>
                                  <p className="text-[11px] tabular-nums text-muted-foreground">
                                    {trimAmount(String(bal?.amount ?? 0))} {coinItem.name}
                                  </p>
                                </>
                              )}
                            </div>
                          )}
                          <Switch
                            checked={enabled}
                            disabled={!hasAddress || updateCoin.isPending}
                            onCheckedChange={() => onChangeCoin(item.chainId, coinItem.name)}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )
        })
      )}

      <BindAddressDialog
        chain={dialog.chain}
        addressId={dialog.addressId}
        address={dialog.address}
        label={dialog.label}
        isDefault={dialog.isDefault}
        mode={dialog.mode}
        openDialog={dialog.open}
        handleCloseDialog={handleCloseDialog}
      />

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => {
          if (!open && !deleteAddress.isPending) setPendingDelete(null)
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove receive address?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `This will remove ${pendingDelete.label || 'Untitled'} (${OmitMiddleString(pendingDelete.address, 10)}). Buyers will no longer be able to pay to this address.`
                : 'This receive address will be removed.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl" disabled={deleteAddress.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive hover:bg-destructive/90"
              disabled={deleteAddress.isPending}
              onClick={(e) => {
                e.preventDefault()
                void onDelete()
              }}
            >
              {deleteAddress.isPending ? 'Removing…' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default ManageWallet
