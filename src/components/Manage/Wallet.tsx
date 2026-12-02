import BindAddressDialog from '@/components/Dialog/BindAddressDialog'
import { useSnackPresistStore } from '@/lib'
import Image from 'next/image'
import { BLOCKCHAINNAMES, CHAINIDS, COINS } from '@/packages/constants'
import { useEffect, useState } from 'react'
import { OmitMiddleString } from '@/utils/strings'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Wallet, Link2, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import { useManageWallets, useUpdateWalletCoin, manageKeys } from '@/hooks/queries/useManage'
import { useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const ManageWallet = () => {
  const [selectChain, setSelectChain] = useState<CHAINIDS>(CHAINIDS.BITCOIN)
  const [selectAddress, setSelectAddress] = useState<string>()
  const [openEditAddressDialog, setOpenEditAddressDialog] = useState(false)
  const queryClient = useQueryClient()
  const walletsQuery = useManageWallets()
  const updateCoin = useUpdateWalletCoin()
  const wallets = walletsQuery.data ?? []
  const loading = walletsQuery.isLoading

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

  const isCoinEnabled = (chainId: CHAINIDS, coinName: string) => {
    const wallet = getWallet(chainId)
    if (!wallet?.address) return false
    return !wallet.disable_coin.split(',').filter(Boolean).includes(coinName)
  }

  const onChangeCoin = async (chain: CHAINIDS, coin: COINS) => {
    try {
      const wallet = getWallet(chain)
      if (!wallet?.address) {
        showError('Bind a payout address for this chain before enabling coins')
        return
      }
      const disableArray = wallet.disable_coin.split(',').filter(Boolean)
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
    setOpenEditAddressDialog(false)
    setSelectAddress(undefined)
    await queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
          <Wallet className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Wallet Setup</h3>
          <p className="text-xs text-muted-foreground">
            Bind your addresses and manage accepted coins
          </p>
        </div>
      </div>

      {loading ? (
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
          const wallet = getWallet(item.chainId)
          const hasAddress = !!wallet?.address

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
                        <p className="mt-0.5 font-mono text-xs text-emerald-600">
                          {OmitMiddleString(String(wallet.address))}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-muted-foreground">No address bound</p>
                      )}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className={cn(
                      'h-8 gap-1.5 text-xs',
                      hasAddress
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'bg-sky-500 text-white hover:bg-sky-600'
                    )}
                    onClick={() => {
                      setSelectChain(item.chainId)
                      setSelectAddress(wallet?.address || undefined)
                      setOpenEditAddressDialog(true)
                    }}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    {hasAddress ? 'Edit Address' : 'Bind Address'}
                  </Button>
                </div>

                <div className="divide-y divide-border">
                  {item.coins.map((coinItem, ci) => {
                    const enabled = isCoinEnabled(item.chainId, coinItem.name)
                    return (
                      <div
                        key={ci}
                        className={cn(
                          'flex items-center justify-between px-5 py-3 transition-colors',
                          (!hasAddress || !enabled) && 'opacity-50'
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
                            <Image
                              src={coinItem.icon}
                              alt={coinItem.name}
                              width={36}
                              height={36}
                              style={{ width: 'auto', height: 'auto' }}
                            />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{coinItem.name}</p>
                            <p
                              className={cn(
                                'mt-0.5 text-xs',
                                enabled ? 'text-emerald-600' : 'text-muted-foreground'
                              )}
                            >
                              {!hasAddress
                                ? 'Bind address first'
                                : enabled
                                  ? 'Accepted'
                                  : 'Disabled'}
                            </p>
                          </div>
                        </div>
                        <Switch
                          checked={enabled}
                          disabled={!hasAddress || updateCoin.isPending}
                          onCheckedChange={() => onChangeCoin(item.chainId, coinItem.name)}
                        />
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
        chain={selectChain}
        address={selectAddress}
        openDialog={openEditAddressDialog}
        handleCloseDialog={handleCloseDialog}
      />
    </div>
  )
}

export default ManageWallet