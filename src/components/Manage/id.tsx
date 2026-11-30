import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useRouter } from 'next/router'
import { MANAGE_TAB_DATAS } from '@/packages/constants'
import { useEffect, useState } from 'react'
import ManageOrder from './Order'
import ManageWallet from './Wallet'
import ManageNotification from './Notification'
import ManageSetting from './Setting'
import ManageProduct from './Product'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { LayoutDashboard, Loader2, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useShallow } from 'zustand/react/shallow'
import ManageTransaction from './Transaction'
import { useManageUser } from '@/hooks/queries/useManage'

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
      setSnackMessage('Need login')
      setSnackOpen(true)
    }
  }, [uuid, setSnackSeverity, setSnackMessage, setSnackOpen])

  useEffect(() => {
    if (manageUserQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (manageUserQuery.error as Error)?.message || 'Network error. Please try again later.'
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

  const tabComponents: Record<string, React.ReactNode> = {
    '0': <ManageProduct />,
    '1': <ManageOrder />,
    '2': <ManageTransaction />,
    '3': <ManageWallet />,
    '4': <ManageNotification />,
    '5': <ManageSetting />,
  }

  const isOwner = Boolean(user?.profile.username && id === user.profile.username)

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 py-2 sm:py-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <LayoutDashboard className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              User Management
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Manage your products, orders, wallets, and settings
              {user?.profile.username ? ` · @${user.profile.username}` : ''}
            </p>
          </div>
        </div>
      </div>

      {loadingUser ? (
        <div className="flex min-h-[30vh] items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading…</span>
        </div>
      ) : isOwner ? (
        <Tabs value={tabValue} onValueChange={handleTabChange}>
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-border bg-muted/60 p-1">
            {MANAGE_TAB_DATAS.map((item) => (
              <TabsTrigger
                key={item.id}
                value={String(item.id)}
                className="rounded-lg text-sm font-medium data-[state=active]:bg-card data-[state=active]:text-sky-600 data-[state=active]:shadow-sm"
              >
                {item.title}
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.entries(tabComponents).map(([key, component]) => (
            <TabsContent key={key} value={key} className="mt-5">
              {component}
            </TabsContent>
          ))}
        </Tabs>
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
