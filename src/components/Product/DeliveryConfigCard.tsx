import { useEffect, useState } from 'react'
import {
  FileDown,
  KeyRound,
  Link2,
  Loader2,
  Package,
  Trash2,
  Upload,
  Webhook,
  Zap,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import type { ApiResponse } from '@/utils/http/types'

export type DeliveryMode = 'manual' | 'instant'
export type DeliveryType =
  | 'manual_note'
  | 'static_content'
  | 'code_pool'
  | 'file_download'
  | 'webhook'

export type DeliveryConfigData = {
  note?: string
  url?: string
  file_id?: number
  file_name?: string
  file_size?: number
  max_downloads?: number
  webhook_url?: string
  webhook_secret?: string
}

type CodeItem = {
  code_id: number
  code_mask: string
  code_status: string
  order_id?: number
}

type Props = {
  productId?: number
  deliveryMode: DeliveryMode
  deliveryType: DeliveryType
  deliveryConfig: string
  onChangeMode: (mode: DeliveryMode) => void
  onChangeType: (type: DeliveryType) => void
  onChangeConfig: (jsonStr: string) => void
  onNotify?: (msg: string, severity?: 'success' | 'error') => void
}

const DELIVERY_TYPE_OPTIONS: {
  value: DeliveryType
  label: string
  desc: string
  icon: typeof Package
}[] = [
  {
    value: 'manual_note',
    label: 'Manual note / link',
    desc: 'Fulfill each order manually after confirming payment.',
    icon: Package,
  },
  {
    value: 'static_content',
    label: 'Static content / link',
    desc: 'Auto-send a fixed note or invite/download URL.',
    icon: Link2,
  },
  {
    value: 'code_pool',
    label: 'Membership / license codes',
    desc: 'Auto-assign unique codes from a pre-imported pool.',
    icon: KeyRound,
  },
  {
    value: 'file_download',
    label: 'Protected file download',
    desc: 'Upload a private file; buyers get authenticated downloads.',
    icon: FileDown,
  },
  {
    value: 'webhook',
    label: 'Webhook API',
    desc: 'POST a signed callback to your backend to provision access.',
    icon: Webhook,
  },
]

function parseConfig(raw: string): DeliveryConfigData {
  if (!raw?.trim()) return {}
  try {
    return JSON.parse(raw) as DeliveryConfigData
  } catch {
    return {}
  }
}

export default function DeliveryConfigCard({
  productId,
  deliveryMode,
  deliveryType,
  deliveryConfig,
  onChangeMode,
  onChangeType,
  onChangeConfig,
  onNotify,
}: Props) {
  const cfg = parseConfig(deliveryConfig)

  const [codesText, setCodesText] = useState('')
  const [importingCodes, setImportingCodes] = useState(false)
  const [loadingCodes, setLoadingCodes] = useState(false)
  const [codeStats, setCodeStats] = useState({ available: 0, assigned: 0 })
  const [codes, setCodes] = useState<CodeItem[]>([])
  const [uploadingFile, setUploadingFile] = useState(false)
  const [testingWebhook, setTestingWebhook] = useState(false)

  const updateCfg = (patch: Partial<DeliveryConfigData>) => {
    onChangeConfig(JSON.stringify({ ...cfg, ...patch }))
  }

  const handleTestWebhook = async () => {
    const url = (cfg.webhook_url || '').trim()
    if (!url) {
      onNotify?.('Enter a webhook URL to test', 'error')
      return
    }
    setTestingWebhook(true)
    try {
      const res = (await axios.post(Http.delivery_webhook_test, {
        webhook_url: url,
        webhook_secret: (cfg.webhook_secret || '').trim(),
      })) as ApiResponse<unknown>
      if (!res.result) throw new Error(res.message || 'Webhook test failed')
      onNotify?.('Test POST sent — check your webhook receiver (event=order.payment_confirmed.test)', 'success')
    } catch (e) {
      onNotify?.(getErrorMessage(e, 'Delivery webhook test failed'), 'error')
    } finally {
      setTestingWebhook(false)
    }
  }

  const fetchCodes = async () => {
    if (!productId || deliveryType !== 'code_pool') return
    setLoadingCodes(true)
    try {
      const res = (await axios.get(Http.product_delivery_codes, {
        params: { product_id: productId },
      })) as ApiResponse<{
        available_count: number
        assigned_count: number
        codes: CodeItem[]
      }>
      if (res.result && res.data) {
        setCodeStats({
          available: res.data.available_count || 0,
          assigned: res.data.assigned_count || 0,
        })
        setCodes(res.data.codes || [])
      }
    } finally {
      setLoadingCodes(false)
    }
  }

  useEffect(() => {
    void fetchCodes()
  }, [productId, deliveryType])

  const handleImportCodes = async () => {
    if (!productId) {
      onNotify?.('Save the product first, then import codes on the edit page.', 'error')
      return
    }
    const list = codesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!list.length) return
    setImportingCodes(true)
    try {
      const res = (await axios.post(Http.product_delivery_codes, {
        product_id: productId,
        codes: list,
      })) as ApiResponse<{ imported_count: number; available_count: number }>
      if (!res.result) throw new Error(res.message || 'Import failed')
      setCodesText('')
      onNotify?.(`Imported ${res.data?.imported_count ?? list.length} code(s)`, 'success')
      await fetchCodes()
    } catch (e) {
      onNotify?.(getErrorMessage(e, 'Failed to import codes'), 'error')
    } finally {
      setImportingCodes(false)
    }
  }

  const handleDeleteCode = async (codeId: number) => {
    try {
      const res = (await axios.delete(Http.product_delivery_codes, {
        data: { code_id: codeId },
      })) as ApiResponse<unknown>
      if (!res.result) throw new Error(res.message || 'Delete failed')
      await fetchCodes()
    } catch (e) {
      onNotify?.(getErrorMessage(e, 'Failed to remove code'), 'error')
    }
  }

  const handleUploadFile = async (file: File | undefined) => {
    if (!file) return
    setUploadingFile(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = (await axios.post(Http.upload_delivery_file, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })) as ApiResponse<{ file_id: number; file_name: string; file_size: number }>
      if (!res.result || !res.data) throw new Error(res.message || 'Upload failed')
      updateCfg({
        file_id: res.data.file_id,
        file_name: res.data.file_name,
        file_size: res.data.file_size,
      })
      onNotify?.(`Uploaded ${res.data.file_name}`, 'success')
    } catch (e) {
      onNotify?.(getErrorMessage(e, 'Failed to upload delivery file'), 'error')
    } finally {
      setUploadingFile(false)
    }
  }

  return (
    <Card className="rounded-2xl border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4 text-sky-500" /> Digital Delivery
        </CardTitle>
        <CardDescription>
          Choose how this virtual product is delivered after payment is confirmed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label>Delivery mode</Label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['manual', 'Manual', 'Deliver each order yourself'],
                ['instant', 'Instant (Auto)', 'Auto-deliver on payment confirm'],
              ] as const
            ).map(([val, title, sub]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  onChangeMode(val)
                  if (val === 'manual') onChangeType('manual_note')
                  else if (deliveryType === 'manual_note') onChangeType('static_content')
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  deliveryMode === val
                    ? 'border-sky-500 bg-sky-500/10'
                    : 'border-border hover:bg-muted/40'
                }`}
              >
                <div className="text-sm font-medium">{title}</div>
                <div className="text-xs text-muted-foreground">{sub}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Delivery type</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {DELIVERY_TYPE_OPTIONS.filter((opt) =>
              deliveryMode === 'manual' ? opt.value === 'manual_note' : opt.value !== 'manual_note'
            ).map((opt) => {
              const Icon = opt.icon
              const active = deliveryType === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeType(opt.value)}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                    active ? 'border-sky-500 bg-sky-500/10' : 'border-border hover:bg-muted/40'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <div>
                    <div className="text-sm font-medium">{opt.label}</div>
                    <div className="text-xs text-muted-foreground">{opt.desc}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {deliveryMode === 'instant' && deliveryType === 'static_content' && (
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <div className="space-y-1.5">
              <Label>Delivery note / instructions</Label>
              <Textarea
                rows={3}
                placeholder="Access instructions, invite password, or usage guide..."
                value={cfg.note || ''}
                onChange={(e) => updateCfg({ note: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Access / download URL (optional)</Label>
              <Input
                placeholder="https://..."
                value={cfg.url || ''}
                onChange={(e) => updateCfg({ url: e.target.value })}
              />
            </div>
          </div>
        )}

        {deliveryMode === 'instant' && deliveryType === 'code_pool' && (
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            {!productId ? (
              <p className="text-xs text-muted-foreground">
                Save this product first, then you can batch-import membership / license codes on
                the product edit page.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="secondary">Available: {codeStats.available}</Badge>
                  <Badge variant="outline">Assigned: {codeStats.assigned}</Badge>
                </div>
                <div className="space-y-1.5">
                  <Label>Batch import codes (one per line, encrypted at rest)</Label>
                  <Textarea
                    rows={4}
                    placeholder={'VIP-XXXX-0001\nVIP-XXXX-0002'}
                    value={codesText}
                    onChange={(e) => setCodesText(e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleImportCodes()}
                    disabled={importingCodes || !codesText.trim()}
                  >
                    {importingCodes && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                    Import codes
                  </Button>
                </div>
                {loadingCodes ? (
                  <p className="text-xs text-muted-foreground">Loading codes...</p>
                ) : codes.length > 0 ? (
                  <div className="max-h-40 space-y-1.5 overflow-y-auto pt-1">
                    {codes.slice(0, 20).map((c) => (
                      <div
                        key={c.code_id}
                        className="flex items-center justify-between rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs"
                      >
                        <span className="font-mono">{c.code_mask}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-[10px]">
                            {c.code_status}
                          </Badge>
                          {c.code_status === 'available' && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteCode(c.code_id)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </div>
        )}

        {deliveryMode === 'instant' && deliveryType === 'file_download' && (
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-muted">
                {uploadingFile ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {cfg.file_name ? 'Replace file' : 'Upload private file (max 50MB)'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => void handleUploadFile(e.target.files?.[0])}
                />
              </label>
              {cfg.file_name && (
                <span className="text-xs text-foreground">
                  {cfg.file_name} ({Math.max(1, Math.round((cfg.file_size || 0) / 1024))} KB)
                </span>
              )}
            </div>
            <div className="max-w-xs space-y-1.5">
              <Label>Max downloads per order (0 = unlimited)</Label>
              <Input
                type="number"
                min={0}
                value={cfg.max_downloads ?? 0}
                onChange={(e) => updateCfg({ max_downloads: Math.max(0, Number(e.target.value) || 0) })}
              />
            </div>
          </div>
        )}

        {deliveryMode === 'instant' && deliveryType === 'webhook' && (
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <div className="space-y-1.5">
              <Label>Webhook URL (POST)</Label>
              <Input
                placeholder="https://api.yourdomain.com/deshop/provision"
                value={cfg.webhook_url || ''}
                onChange={(e) => updateCfg({ webhook_url: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Signing secret (X-Deshop-Signature HMAC-SHA256)</Label>
              <Input
                placeholder="Optional shared secret"
                value={cfg.webhook_secret || ''}
                onChange={(e) => updateCfg({ webhook_secret: e.target.value })}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Return JSON <code>{'{"note":"...", "url":"https://...", "codes":["..."]}'}</code> with
              HTTP 200 to auto-deliver to the buyer. Failed live calls retry 3 times, then notify you
              on the order timeline.
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-xl"
              disabled={testingWebhook || !(cfg.webhook_url || '').trim()}
              onClick={() => void handleTestWebhook()}
            >
              {testingWebhook ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
              Send test POST
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
