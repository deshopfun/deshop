import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  useDisableAuthenticator,
  useEnableAuthenticator,
  useSetupAuthenticator,
} from '@/hooks/queries/useAuthenticator'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { KeyRound, Loader2, ShieldCheck, ShieldOff } from 'lucide-react'

type Props = {
  enabled?: boolean
}

const AuthenticatorCard = ({ enabled }: Props) => {
  const [setupSecret, setSetupSecret] = useState('')
  const [otpauthUrl, setOtpauthUrl] = useState('')
  const [code, setCode] = useState('')
  const [mode, setMode] = useState<'idle' | 'setup' | 'disable'>('idle')

  const setup = useSetupAuthenticator()
  const enable = useEnableAuthenticator()
  const disable = useDisableAuthenticator()
  const busy = setup.isPending || enable.isPending || disable.isPending

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const toast = (severity: 'success' | 'error', msg: string) => {
    setSnackSeverity(severity)
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const onStartSetup = async () => {
    try {
      const data = await setup.mutateAsync()
      setSetupSecret(data.secret)
      setOtpauthUrl(data.otpauth_url)
      setCode('')
      setMode('setup')
    } catch (e) {
      toast('error', getErrorMessage(e, 'Could not start authenticator setup'))
    }
  }

  const onEnable = async () => {
    if (!code.trim()) return toast('error', 'Enter the 6-digit code from your app')
    try {
      await enable.mutateAsync(code.trim())
      setMode('idle')
      setSetupSecret('')
      setOtpauthUrl('')
      setCode('')
      toast('success', 'Authenticator enabled')
    } catch (e) {
      toast('error', getErrorMessage(e, 'Invalid authenticator code'))
    }
  }

  const onDisable = async () => {
    if (!code.trim()) return toast('error', 'Enter the 6-digit code from your app')
    try {
      await disable.mutateAsync(code.trim())
      setMode('idle')
      setCode('')
      toast('success', 'Authenticator disabled')
    } catch (e) {
      toast('error', getErrorMessage(e, 'Invalid authenticator code'))
    }
  }

  return (
    <Card className="rounded-2xl border-border shadow-sm">
      <CardContent className="flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Authenticator app</h4>
              <p className="text-xs text-muted-foreground">
                Google Authenticator / Authy — required after email login when enabled
              </p>
            </div>
          </div>
          <Badge
            className={
              enabled
                ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10'
                : 'border-border'
            }
            variant={enabled ? 'default' : 'secondary'}
          >
            {enabled ? 'Enabled' : 'Off'}
          </Badge>
        </div>

        {mode === 'idle' && !enabled && (
          <Button
            type="button"
            className="h-11 w-full gap-2 rounded-xl bg-sky-500 font-semibold text-white hover:bg-sky-600 sm:w-auto"
            onClick={() => void onStartSetup()}
            disabled={busy}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Set up authenticator
          </Button>
        )}

        {mode === 'idle' && enabled && (
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-xl sm:w-auto"
            onClick={() => {
              setCode('')
              setMode('disable')
            }}
          >
            <ShieldOff className="h-4 w-4" />
            Disable authenticator
          </Button>
        )}

        {mode === 'setup' && (
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">
              Scan this QR with Google Authenticator (or any TOTP app), then enter the 6-digit code.
            </p>
            {otpauthUrl ? (
              <div className="mx-auto rounded-xl bg-white p-3">
                <QRCodeSVG value={otpauthUrl} size={180} level="M" bgColor="#ffffff" fgColor="#0f172a" />
              </div>
            ) : null}
            <div className="rounded-lg border border-dashed border-border bg-card px-3 py-2">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Manual key</p>
              <p className="break-all font-mono text-sm font-semibold text-foreground">{setupSecret}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="totp-enable">Verification code</Label>
              <Input
                id="totp-enable"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="h-11 font-mono tracking-widest"
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                className="h-11 flex-1 gap-2 rounded-xl bg-sky-500 font-semibold text-white hover:bg-sky-600"
                onClick={() => void onEnable()}
                disabled={busy}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enable'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => {
                  setMode('idle')
                  setSetupSecret('')
                  setOtpauthUrl('')
                  setCode('')
                }}
                disabled={busy}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {mode === 'disable' && (
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">
              Enter a current authenticator code to disable 2FA on this account.
            </p>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="totp-disable">Verification code</Label>
              <Input
                id="totp-disable"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="h-11 font-mono tracking-widest"
              />
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="destructive"
                className="h-11 flex-1 gap-2 rounded-xl"
                onClick={() => void onDisable()}
                disabled={busy}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm disable'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl"
                onClick={() => {
                  setMode('idle')
                  setCode('')
                }}
                disabled={busy}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default AuthenticatorCard
