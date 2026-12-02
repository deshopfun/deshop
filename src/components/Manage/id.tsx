import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useRouter } from 'next/router'
import { MANAGE_TAB_DATAS } from '@/packages/constants'
import { useEffect, useMemo, useState } from 'react'
import ManageOrder from './Order'
import ManageWallet from './Wallet'
import ManageNotification from './Notification'
import ManageSetting from './Setting'
import ManageProduct from './Product'
import ManageRates from './Rates'
import { Loader2, ShieldAlert, LayoutDashboard, Package, ShoppingBag, ArrowLeftRight, Wallet, Bell, Settings, LineChart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useShallow } from 'zustand/react/shallow'
import ManageTransaction from './Transaction'
import { useManageUser } from '@/hooks/queries/useManage'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import type { LucideIcon } from 'lucide-react'

const TAB_ICONS: Record<string, LucideIcon> = {
  products: Package,
  orders: ShoppingBag,
  transactions: ArrowLeftRight,
  wallets: Wallet,
  notifications: Bell,
  rates: LineChart,
  settings: Settings,
}

const TAB_COMPONENTS: Record<string, React.ReactNode> = {
  '0': <ManageProduct />,
  '1': <ManageOrder />,
  '2': <ManageTransaction />,
  '3': <ManageWallet />,
  '4': <ManageNotification />,
  '5': <ManageRates />,
  '6': <ManageSetting />,
}

const ManageDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const tab = typeof router.query.tab === 'string' ? router.query.tab : ''

  const [tabValue, setTabValue] = useState('0')

  const { uuid } = useUserPresistStore(
    useShallow((state) => ({
      uuid: state.uuid,
    }))
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const manageUserQuery = useManageUser(!!uuid && router.isReady)
  const user = manageUserQuery.data
  const loadingUser = manageUserQuery.isLoading || !router.isReady

  useEffect(() => {
    if (!uuid) {
      setSnackSeverity('error')
      setSnackMessage('Please sign in to continue')
      setSnackOpen(true)
    }
  }, [uuid, setSnackSeverity, setSnackMessage, setSnackOpen])

  useEffect(() => {
    if (manageUserQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (manageUserQuery.error as Error)?.message || 'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [
    manageUserQuery.isError,
    manageUserQuery.error,
    setSnackSeverity,
    setSnackMessage,
    setSnackOpen,
  ])

  const handleTabChange = (value: string) => {
    const tabId = MANAGE_TAB_DATAS.find((item) => item.id === Number(value))?.tabId
    void router.replace({ pathname: router.pathname, query: { ...router.query, tab: tabId } })
    setTabValue(value)
  }

  useEffect(() => {
    if (tab) {
      const tabId = MANAGE_TAB_DATAS.find((item) => item.tabId === tab)?.id
      setTabValue(String(tabId ?? 0))
    }
  }, [tab])

  const activeTab = useMemo(
    () => MANAGE_TAB_DATAS.find((item) => String(item.id) === tabValue) ?? MANAGE_TAB_DATAS[0],
    [tabValue]
  )

  const isOwner = Boolean(user?.profile.username && id === user.profile.username)

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 py-2 sm:py-4">
      <header className="relative overflow-hidden rounded-2xl border border-border bg-[linear-gradient(135deg,rgba(14,165,233,0.16),transparent_42%),linear-gradient(180deg,hsl(var(--card)),hsl(var(--card)))] p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_45%)]" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <LayoutDashboard className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-sky-700/80">
                Workspace
              </p>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Manage
              </h1>
              <p className="mt-0.5 max-w-xl text-sm text-muted-foreground">
                {activeTab?.description ||
                  'Products, orders, wallets, and account settings in one place.'}
              </p>
            </div>
          </div>

          {user?.profile ? (
            <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-card/70 px-3 py-2 backdrop-blur-sm">
              <Avatar className="h-9 w-9">
                <AvatarImage
                  src={GetAbosolutePathByRelative(user.profile.avatar_url, 'avatar')}
                />
                <AvatarFallback>
                  {(user.profile.username || 'U').slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  @{user.profile.username}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.profile.email || 'Signed in'}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {loadingUser ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading…</span>
        </div>
      ) : isOwner ? (
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <aside className="hidden w-56 shrink-0 md:block lg:w-60">
            <nav className="sticky top-20 flex flex-col gap-1 rounded-2xl border border-border bg-card p-2">
              {MANAGE_TAB_DATAS.map((item) => {
                const Icon = TAB_ICONS[item.tabId] ?? Package
                const selected = String(item.id) === tabValue
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(String(item.id))}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors',
                      selected
                        ? 'bg-sky-500/12 text-sky-700'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                    )}
                  >
                    <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', selected && 'text-sky-600')} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      {item.description ? (
                        <span className="mt-0.5 block text-[11px] leading-snug opacity-80">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-4 -mx-1 overflow-x-auto px-1 md:hidden">
              <div className="flex w-max gap-1 rounded-xl border border-border bg-muted/50 p-1">
                {MANAGE_TAB_DATAS.map((item) => {
                  const Icon = TAB_ICONS[item.tabId] ?? Package
                  const selected = String(item.id) === tabValue
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabChange(String(item.id))}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                        selected
                          ? 'bg-card text-sky-600 shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.title}
                    </button>
                  )
                })}
              </div>
            </div>

            <section className="min-h-[50vh]">{TAB_COMPONENTS[tabValue]}</section>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-24 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <p className="font-semibold text-foreground">Page not found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            You don&apos;t have permission to view this management page.
          </p>
          <Button
            variant="outline"
            className="mt-5 rounded-xl"
            onClick={() => void router.push('/')}
          >
            Back to Home
          </Button>
        </div>
      )}
    </div>
  )
}

export default ManageDetails
