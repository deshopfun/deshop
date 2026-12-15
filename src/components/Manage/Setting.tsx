import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { CURRENCYS } from '@/packages/constants/currency'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Settings,
  User,
  Mail,
  Gift,
  FileText,
  Clock,
  Coins,
  Save,
  Loader2,
  Moon,
  LineChart,
  Shield,
  SlidersHorizontal,
} from 'lucide-react'
import { ZoneSwitcher } from '@/components/Manage/ZoneSwitcher'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { toPlainSnippet } from '@/utils/storyTime'
import { useShallow } from 'zustand/react/shallow'
import { useUpdateUserCurrency, useUserSetting } from '@/hooks/queries/useUserSetting'
import {
  formatPriceProvider,
  useCryptoPriceMeta,
} from '@/hooks/queries/useCryptoPriceMeta'
import type { LucideIcon } from 'lucide-react'
import ThemeToggle from '@/components/Theme/ThemeToggle'
import AuthenticatorCard from '@/components/Manage/AuthenticatorCard'
import { getErrorMessage } from '@/utils/http/toUserMessage'

const InfoRow = ({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value?: string
}) => (
  <div className="flex items-center justify-between border-b border-dashed border-border py-3 last:border-0">
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </div>
    <span className="text-sm font-semibold text-foreground">{value || '—'}</span>
  </div>
)

const ManageSetting = () => {
  const router = useRouter()
  const [currency, setCurrency] = useState('')
  const [zone, setZone] = useState<'account' | 'preferences'>('account')
  const settingQuery = useUserSetting()
  const updateCurrency = useUpdateUserCurrency()
  const setStoreDisplayCurrency = useUserPresistStore((s) => s.setDisplayCurrency)
  const priceMetaQuery = useCryptoPriceMeta()
  const user = settingQuery.data
  const pageLoading = settingQuery.isLoading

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
    if (user?.currency) setCurrency(user.currency)
  }, [user?.currency])

  useEffect(() => {
    if (settingQuery.isError) {
      showError(
        (settingQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settingQuery.isError, settingQuery.error])

  const onSave = async () => {
    if (!currency) return showError('Please select a currency')
    try {
      await updateCurrency.mutateAsync(currency)
      setStoreDisplayCurrency(currency)
      showSuccess('Settings saved successfully')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const currencyCode = CURRENCYS.find((c) => c.name === currency)?.code
  const saving = updateCurrency.isPending
  const providerLabel = formatPriceProvider(priceMetaQuery.data?.source)
  const updatedAt = Number(priceMetaQuery.data?.updated_at || 0)
  const updatedLabel =
    updatedAt > 0
      ? new Date(updatedAt).toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : null

  if (pageLoading) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <div className="h-12 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted" />
        <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl border border-border bg-muted" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
          <Settings className="h-4 w-4" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Account Settings</h3>
          <p className="text-xs text-muted-foreground">Manage your profile and preferences</p>
        </div>
      </div>

      <ZoneSwitcher
        value={zone}
        onChange={setZone}
        options={[
          {
            id: 'account',
            label: 'Account',
            icon: Shield,
            accent: 'sky',
            description: 'Profile details and two-factor authentication.',
          },
          {
            id: 'preferences',
            label: 'Preferences',
            icon: SlidersHorizontal,
            accent: 'amber',
            description: 'Theme and preferred display currency.',
          },
        ]}
      />

      {zone === 'account' ? (
        <>
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="flex flex-col gap-2 p-6">
              <div className="mb-2 flex items-center gap-4 border-b border-border pb-4">
                <Avatar className="h-16 w-16 border-2 border-border">
                  <AvatarImage
                    src={GetAbosolutePathByRelative(user?.avatar_url, 'avatar')}
                    alt="avatar"
                  />
                  <AvatarFallback className="bg-sky-500/15 text-lg font-bold text-sky-600">
                    {user?.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-lg font-bold text-foreground">{user?.username || '—'}</p>
                  <p className="text-sm text-muted-foreground">{user?.email || '—'}</p>
                </div>
              </div>

              <InfoRow icon={User} label="Username" value={user?.username} />
              <InfoRow icon={Mail} label="Email" value={user?.email} />
              <InfoRow icon={Gift} label="Invitation Code" value={user?.invitation_code} />
              <InfoRow icon={FileText} label="Bio" value={toPlainSnippet(user?.bio) || undefined} />
              <InfoRow
                icon={Clock}
                label="Member Since"
                value={
                  user?.create_time
                    ? new Date(Number(user.create_time)).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : undefined
                }
              />
            </CardContent>
          </Card>

          <AuthenticatorCard enabled={Boolean(user?.has_authenticator)} />
        </>
      ) : (
        <>
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
                  <Moon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">Appearance</h4>
                  <p className="text-xs text-muted-foreground">
                    Choose light, dark, or follow your system setting
                  </p>
                </div>
              </div>
              <ThemeToggle />
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="flex flex-col gap-4 p-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                  <Coins className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-foreground">Currency Preference</h4>
                  <p className="text-xs text-muted-foreground">
                    Preferred fiat for browsing (display only). Each product&apos;s listing currency
                    is set in the Variants editor; checkout settles in that listing currency.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="h-10 flex-1">
                    <SelectValue placeholder="Choose currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCYS.map((item, i) => (
                      <SelectItem key={i} value={item.name}>
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-mono text-xs text-muted-foreground">
                            {item.code}
                          </span>
                          <span>{item.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {currencyCode && (
                  <div className="flex h-10 items-center rounded-lg border border-border bg-muted px-4">
                    <span className="text-sm font-bold text-foreground">{currencyCode}</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <LineChart className="h-4 w-4 text-sky-600" />
                  <span className="text-sm font-medium text-foreground">Exchange rate provider</span>
                  {priceMetaQuery.isLoading ? (
                    <Badge variant="secondary" className="border-border">
                      Loading…
                    </Badge>
                  ) : priceMetaQuery.isError ? (
                    <Badge variant="secondary" className="border-border text-muted-foreground">
                      Unavailable
                    </Badge>
                  ) : (
                    <Badge className="border-sky-500/20 bg-sky-500/10 text-sky-700 hover:bg-sky-500/10">
                      {providerLabel}
                    </Badge>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Checkout crypto amounts use live FX from this provider
                  {currency ? ` and are shown against ${currency}` : ''}. Fallback order: CoinGecko →
                  Binance → CoinCap.
                  {updatedLabel ? ` Last refreshed ${updatedLabel}.` : ''}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="h-11 flex-1 gap-2 rounded-xl bg-sky-500 font-semibold text-white hover:bg-sky-600"
                  onClick={onSave}
                  disabled={saving}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="h-4 w-4" /> Save Settings
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 gap-2 rounded-xl"
                  onClick={() =>
                    void router.replace({
                      pathname: router.pathname,
                      query: { ...router.query, tab: 'rates' },
                    })
                  }
                >
                  <LineChart className="h-4 w-4" />
                  View rates
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default ManageSetting
