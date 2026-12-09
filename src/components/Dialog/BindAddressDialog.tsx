import { useSnackPresistStore } from '@/lib'
import { CHAINIDS } from '@/packages/constants'
import { useEffect, useState } from 'react'
import { FindChainNamesByChainids } from '@/utils/web3'
import { useCreateWalletAddress, useUpdateWalletAddress } from '@/hooks/queries/useManage'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Link2, Loader2, Wallet } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'

interface DialogType {
  chain: CHAINIDS
  addressId?: number
  address?: string
  label?: string
  isDefault?: boolean
  /** When true, create a new address instead of replacing the default via legacy bind. */
  mode?: 'create' | 'edit'
  openDialog: boolean
  handleCloseDialog: () => Promise<void>
}

export default function BindAddressDialog({
  chain,
  addressId,
  address: propsAddress,
  label: propsLabel,
  isDefault: propsIsDefault,
  mode = 'create',
  openDialog,
  handleCloseDialog,
}: DialogType) {
  const [address, setAddress] = useState('')
  const [label, setLabel] = useState('')
  const [asDefault, setAsDefault] = useState(true)
  const createAddress = useCreateWalletAddress()
  const updateAddress = useUpdateWalletAddress()
  const loading = createAddress.isPending || updateAddress.isPending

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
    if (openDialog) {
      setAddress((propsAddress || '').trim())
      setLabel((propsLabel || '').trim())
      setAsDefault(propsIsDefault ?? mode === 'create')
      return
    }
    setAddress('')
    setLabel('')
    setAsDefault(true)
  }, [openDialog, propsAddress, propsLabel, propsIsDefault, mode, chain])

  const handleClose = async () => {
    setAddress('')
    setLabel('')
    await handleCloseDialog()
  }

  const onClickSave = async () => {
    const trimmed = address.trim()
    if (!trimmed) {
      showError('Please enter a wallet address')
      return
    }
    try {
      if (mode === 'edit' && addressId) {
        await updateAddress.mutateAsync({
          address_id: addressId,
          address: trimmed,
          label: label.trim(),
          is_default: asDefault ? 'true' : undefined,
        })
        showSuccess('Receive address updated')
      } else {
        await createAddress.mutateAsync({
          chain_id: chain,
          address: trimmed,
          label: label.trim() || undefined,
          is_default: asDefault ? 'true' : 'false',
        })
        showSuccess('Receive address added')
      }
      setAddress('')
      setLabel('')
      await handleCloseDialog()
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const chainName = FindChainNamesByChainids(chain)
  const canSave = address.trim().length > 0 && !loading
  const title = mode === 'edit' ? 'Edit Receive Address' : 'Add Receive Address'

  return (
    <Dialog
      open={openDialog}
      onOpenChange={(open) => {
        if (!open) void handleClose()
      }}
    >
      <DialogContent className="max-w-md rounded-2xl p-0 gap-0 overflow-hidden">
        <div className="bg-gradient-to-br from-blue-600 to-sky-400 px-6 py-6 flex flex-col items-center gap-2 text-white text-center">
          <div className="h-14 w-14 rounded-full bg-white/20 flex items-center justify-center">
            <Wallet className="h-7 w-7 text-white" />
          </div>
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-bold">{title}</DialogTitle>
          </DialogHeader>
          <p className="text-white/80 text-sm">
            Link a wallet address to receive payments on {chainName}
          </p>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-sky-500/10 rounded-xl">
            <Link2 className="h-4 w-4 text-sky-500 shrink-0" />
            <span className="text-sm text-sky-700 dark:text-sky-300">
              Network: <span className="font-semibold">{chainName}</span>
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Hot wallet, Cold storage"
              maxLength={64}
              autoComplete="off"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address">
              Wallet Address <span className="text-red-500">*</span>
            </Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={`Enter your ${chainName} address`}
              className="font-mono text-sm"
              autoFocus
              autoComplete="off"
              spellCheck={false}
            />
            <p className="text-xs text-muted-foreground">
              Payments are sent directly to this address. It will be registered for payment scanning.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
            <div>
              <p className="text-sm font-medium text-foreground">Default receive address</p>
              <p className="text-xs text-muted-foreground">
                Buyers pay to the default address for this chain
              </p>
            </div>
            <Switch checked={asDefault} onCheckedChange={setAsDefault} disabled={loading} />
          </div>
        </div>

        <DialogFooter className="px-6 pb-6 flex flex-col gap-2">
          <Button
            variant="ghost"
            className="h-10 text-muted-foreground"
            onClick={() => void handleClose()}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            className="h-11 bg-sky-500 hover:bg-sky-600 text-white font-semibold gap-2"
            onClick={() => void onClickSave()}
            disabled={!canSave}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Link2 className="h-4 w-4" /> Save Address
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
