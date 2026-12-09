import { useEffect, useMemo, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Zap, CheckCircle2, ExternalLink } from 'lucide-react'
import {
  useManageLightning,
  useSetLightningEnabled,
  useUpsertLightning,
} from '@/hooks/queries/useManage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { cn } from '@/lib/utils'

type LightningKindConfig = {
  id: string
  label: string
  hint: string
  serverPlaceholder: string
  presets: { label: string; url: string }[]
  links: { label: string; href: string }[]
  credentialHint: string
  fields: Array<'macaroon' | 'cert' | 'token' | 'rune' | 'wallet_id' | 'lndhub_note'>
}

const KIND_CONFIGS: LightningKindConfig[] = [
  {
    id: 'LNBITS',
    label: 'LNBits (hosted / self-hosted)',
    hint: 'Public LNBits instance or your own. Base URL + Invoice/Admin API key.',
    serverPlaceholder: 'https://legend.lnbits.com',
    presets: [
      { label: 'legend.lnbits.com', url: 'https://legend.lnbits.com' },
      { label: 'demo.lnbits.com', url: 'https://demo.lnbits.com' },
      { label: 'lnbits.bitcointalk.org', url: 'https://lnbits.bitcointalk.org' },
    ],
    links: [
      { label: 'LNBits home', href: 'https://lnbits.com' },
      { label: 'Create wallet (Legend)', href: 'https://legend.lnbits.com' },
      { label: 'API docs', href: 'https://github.com/lnbits/lnbits/blob/main/docs/guide/api.md' },
    ],
    credentialHint: 'Wallet → API keys → Invoice key (receive-only) or Admin key.',
    fields: ['token'],
  },
  {
    id: 'OPENNODE',
    label: 'OpenNode (hosted)',
    hint: 'Custodial Lightning API. Use live or dev API host + API key.',
    serverPlaceholder: 'https://api.opennode.com',
    presets: [
      { label: 'api.opennode.com (live)', url: 'https://api.opennode.com' },
      { label: 'dev-api.opennode.com', url: 'https://dev-api.opennode.com' },
    ],
    links: [
      { label: 'OpenNode dashboard', href: 'https://app.opennode.com' },
      { label: 'Developers', href: 'https://developers.opennode.com' },
      { label: 'API reference', href: 'https://developers.opennode.com/reference' },
    ],
    credentialHint: 'Dashboard → Developers → API keys. Set system.public-api-url for webhooks.',
    fields: ['token'],
  },
  {
    id: 'BLINK',
    label: 'Blink (hosted)',
    hint: 'Blink GraphQL endpoint + API key + wallet id.',
    serverPlaceholder: 'https://api.blink.sv/graphql',
    presets: [{ label: 'api.blink.sv/graphql', url: 'https://api.blink.sv/graphql' }],
    links: [
      { label: 'Blink', href: 'https://www.blink.sv' },
      { label: 'Developer docs', href: 'https://dev.blink.sv' },
      { label: 'API dashboard', href: 'https://dashboard.blink.sv' },
    ],
    credentialHint: 'Create an API key and copy the BTC wallet id from your Blink account.',
    fields: ['token', 'wallet_id'],
  },
  {
    id: 'LNDHUB',
    label: 'LNDHub (BlueWallet-style)',
    hint: 'Paste a full lndhub://login:password@https://host connection string.',
    serverPlaceholder: 'lndhub://login:password@https://lndhub.example.com',
    presets: [],
    links: [
      { label: 'LNDHub docs', href: 'https://github.com/BlueWallet/LndHub' },
      { label: 'BlueWallet', href: 'https://bluewallet.io' },
    ],
    credentialHint: 'Export connection string from your LNDHub / BlueWallet lightning account.',
    fields: ['lndhub_note'],
  },
  {
    id: 'LND',
    label: 'LND (self-hosted)',
    hint: 'Node REST endpoint + invoice/admin macaroon (hex). Optional TLS thumbprint.',
    serverPlaceholder: 'https://127.0.0.1:8080',
    presets: [
      { label: 'Local REST :8080', url: 'https://127.0.0.1:8080' },
      { label: 'Local REST :10080', url: 'https://127.0.0.1:10080' },
    ],
    links: [
      {
        label: 'LND REST API',
        href: 'https://docs.lightning.engineering/lightning-network-tools/lnd/rest-api-reference',
      },
      {
        label: 'Macaroon & TLS',
        href: 'https://docs.lightning.engineering/lightning-network-tools/lnd/macaroons',
      },
      { label: 'Voltage', href: 'https://www.voltage.cloud' },
      { label: 'Umbrel', href: 'https://umbrel.com' },
    ],
    credentialHint: 'Export invoice.macaroon (or admin.macaroon) as hex. REST is usually :8080.',
    fields: ['macaroon', 'cert'],
  },
  {
    id: 'CLN',
    label: 'Core Lightning (self-hosted)',
    hint: 'CLN REST / clnrest base URL + rune.',
    serverPlaceholder: 'https://127.0.0.1:3010',
    presets: [{ label: 'Local clnrest :3010', url: 'https://127.0.0.1:3010' }],
    links: [
      { label: 'Core Lightning docs', href: 'https://docs.corelightning.org' },
      { label: 'REST / rune guide', href: 'https://docs.corelightning.org/docs/rest' },
    ],
    credentialHint: 'Generate a rune with invoice permissions for the REST interface.',
    fields: ['rune'],
  },
]

export default function LightningWallet() {
  const lnQuery = useManageLightning()
  const upsert = useUpsertLightning()
  const setEnabled = useSetLightningEnabled()
  const cfg = lnQuery.data

  const [kind, setKind] = useState('LNBITS')
  const [server, setServer] = useState('')
  const [macaroon, setMacaroon] = useState('')
  const [cert, setCert] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [rune, setRune] = useState('')
  const [walletId, setWalletId] = useState('')

  const kindConfig = useMemo(
    () => KIND_CONFIGS.find((k) => k.id === kind) ?? KIND_CONFIGS[0],
    [kind]
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (!cfg) return
    if (cfg.kind) setKind(cfg.kind)
    if (cfg.server) setServer(cfg.server)
  }, [cfg])

  const configured = cfg?.configured === 'true'
  const enabled = cfg?.enabled === 'true'

  const save = async (testOnly: boolean) => {
    try {
      await upsert.mutateAsync({
        kind,
        server: server.trim(),
        macaroon: macaroon.trim() || undefined,
        cert_thumbprint: cert.trim() || undefined,
        access_token: accessToken.trim() || undefined,
        rune: rune.trim() || undefined,
        wallet_id: walletId.trim() || undefined,
        enabled: true,
        test_only: testOnly,
      })
      setSnackSeverity('success')
      setSnackMessage(testOnly ? 'Connection OK' : 'Lightning wallet saved')
      setSnackOpen(true)
      if (!testOnly) {
        setMacaroon('')
        setCert('')
        setAccessToken('')
        setRune('')
        setWalletId('')
      }
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to save lightning wallet'))
      setSnackOpen(true)
    }
  }

  const toggleEnabled = async (next: boolean) => {
    try {
      await setEnabled.mutateAsync(next)
      setSnackSeverity('success')
      setSnackMessage(next ? 'Lightning enabled' : 'Lightning disabled')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to update lightning status'))
      setSnackOpen(true)
    }
  }

  return (
    <Card className="overflow-hidden rounded-2xl border-border shadow-sm">
      <CardContent className="p-0">
        <div
          className={cn(
            'flex items-center justify-between border-b border-border px-5 py-4',
            configured && enabled ? 'bg-amber-500/10' : 'bg-muted/40'
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl',
                configured && enabled
                  ? 'bg-amber-500/15 text-amber-600'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              {configured && enabled ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <Zap className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Bitcoin Lightning</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                LND / CLN self-hosted, or LNBits / OpenNode / Blink / LNDHub
              </p>
            </div>
          </div>
          {configured ? (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px]">
                {cfg?.kind || '—'}
              </Badge>
              <Switch
                checked={enabled}
                disabled={setEnabled.isPending}
                onCheckedChange={(v) => void toggleEnabled(v)}
              />
            </div>
          ) : null}
        </div>

        <div className="space-y-4 px-5 py-4">
          <div className="space-y-2">
            <Label>Backend</Label>
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger>
                <SelectValue placeholder="Select backend" />
              </SelectTrigger>
              <SelectContent>
                {KIND_CONFIGS.map((k) => (
                  <SelectItem key={k.id} value={k.id}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">{kindConfig.hint}</p>
          </div>

          <div className="space-y-2">
            <Label>Server URL / connection</Label>
            <Input
              placeholder={kindConfig.serverPlaceholder}
              value={server}
              onChange={(e) => setServer(e.target.value)}
            />
            {kindConfig.presets.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <span className="mr-1 self-center text-[11px] text-muted-foreground">
                  Quick fill:
                </span>
                {kindConfig.presets.map((p) => (
                  <Button
                    key={p.url}
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 rounded-lg px-2 text-[11px]"
                    onClick={() => setServer(p.url)}
                  >
                    {p.label}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-border bg-muted/30 px-3 py-2.5">
            <p className="text-[11px] font-medium text-foreground">Setup links</p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {kindConfig.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-sky-600 hover:underline"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              {kindConfig.credentialHint}
            </p>
          </div>

          {kindConfig.fields.includes('macaroon') ? (
            <div className="space-y-2">
              <Label>Macaroon {configured ? '(leave blank to keep)' : ''}</Label>
              <Input
                type="password"
                autoComplete="off"
                placeholder="hex macaroon"
                value={macaroon}
                onChange={(e) => setMacaroon(e.target.value)}
              />
            </div>
          ) : null}

          {kindConfig.fields.includes('cert') ? (
            <div className="space-y-2">
              <Label>TLS cert thumbprint (optional)</Label>
              <Input
                autoComplete="off"
                placeholder="optional"
                value={cert}
                onChange={(e) => setCert(e.target.value)}
              />
            </div>
          ) : null}

          {kindConfig.fields.includes('token') ? (
            <div className="space-y-2">
              <Label>API key {configured ? '(leave blank to keep)' : ''}</Label>
              <Input
                type="password"
                autoComplete="off"
                placeholder="API key / access token"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
          ) : null}

          {kindConfig.fields.includes('wallet_id') ? (
            <div className="space-y-2">
              <Label>
                Wallet ID{' '}
                {cfg?.wallet_id_hint ? `(saved ${cfg.wallet_id_hint})` : configured ? '(leave blank to keep)' : ''}
              </Label>
              <Input
                autoComplete="off"
                placeholder="Blink BTC wallet id"
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
              />
            </div>
          ) : null}

          {kindConfig.fields.includes('rune') ? (
            <div className="space-y-2">
              <Label>Rune {configured ? '(leave blank to keep)' : ''}</Label>
              <Input
                type="password"
                autoComplete="off"
                placeholder="CLN rune"
                value={rune}
                onChange={(e) => setRune(e.target.value)}
              />
            </div>
          ) : null}

          {kindConfig.fields.includes('lndhub_note') ? (
            <p className="text-[11px] text-muted-foreground">
              Credentials are embedded in the connection string — no separate API key field.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              disabled={upsert.isPending || !server.trim()}
              onClick={() => void save(true)}
            >
              Test connection
            </Button>
            <Button
              size="sm"
              className="bg-amber-500 text-white hover:bg-amber-600"
              disabled={upsert.isPending || !server.trim()}
              onClick={() => void save(false)}
            >
              {upsert.isPending ? 'Saving…' : configured ? 'Update' : 'Save & enable'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
