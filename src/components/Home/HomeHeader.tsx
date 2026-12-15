import { useRouter } from 'next/router'
import HomeSearch from '@/components/Home/HomeSearch'
import HowItWorksDialog from '@/components/Home/HowItWorksDialog'
import TopCategoryMenu from '@/components/Home/TopCategoryMenu'
import TopNavDrawer from '@/components/Home/TopNavDrawer'
import NotificationPreview from '@/components/Home/NotificationPreview'
import { useCartPresistStore, useUserPresistStore } from '@/lib'
import { useEffect, useMemo, useState } from 'react'
import { useChatUnreadTotal } from '@/hooks/queries/useChat'
import { useNotifications } from '@/hooks/queries/useNotifications'
import { OmitMiddleString } from '@/utils/strings'
import { useUserSetting } from '@/hooks/queries/useUserSetting'
import { Button } from '@/components/ui/button'
import { AccountBadge, isSpecialAccount } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import {
  ShoppingCart,
  Heart,
  History,
  Plus,
  User,
  Settings,
  LogOut,
  Info,
  Search,
  X,
  Menu,
  MessageCircleMore,
  Bell,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { SiteLogo } from '@/components/Logo/SiteLogo'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { goCreateProduct, goLogin } from '@/utils/authRoute'
import LanguageSubmenu from '../Language/LanguageSubmenu'
import ThemeSubmenu from '../Theme/ThemeSubmenu'
import ThemeCycleButton from '../Theme/ThemeCycleButton'
import { cn } from '@/lib/utils'
import { useShallow } from 'zustand/react/shallow'
import Link from 'next/link'

const ICON_BTN =
  'h-9 w-9 sm:h-10 sm:w-10 rounded-xl text-muted-foreground hover:text-foreground hover:bg-sky-500/10'
const ICON = 'h-5 w-5'

type HomeHeaderProps = {
  /** Seller shell: hamburger opens left sidebar */
  showMenuButton?: boolean
  onMenuClick?: () => void
  /** Buyer shell: logo + Explore/Categories in the top bar */
  topNav?: boolean
}

const HomeHeader = ({
  showMenuButton = false,
  onMenuClick,
  topNav = false,
}: HomeHeaderProps) => {
  const router = useRouter()
  const [howItWorksOpen, setHowItWorksOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [buyerDrawerOpen, setBuyerDrawerOpen] = useState(false)

  const { resetUser, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      resetUser: state.resetUser,
      isLogin: state.isLogin,
    }))
  )

  const { cart } = useCartPresistStore(
    useShallow((state) => ({
      cart: state.cart,
    }))
  )

  const userSettingQuery = useUserSetting(isLogin)
  const avatarUrl = userSettingQuery.data?.avatar_url
  const username = userSettingQuery.data?.username
  const collectNumber = userSettingQuery.data?.collects?.length ?? 0
  const { unreadTotal: chatUnreadTotal } = useChatUnreadTotal(isLogin)
  const notificationsQuery = useNotifications(isLogin)
  const notifUnread = useMemo(
    () => (notificationsQuery.data ?? []).filter((n) => n.is_read === 'false').length,
    [notificationsQuery.data]
  )
  const headerUnread = chatUnreadTotal + notifUnread

  const onClickLogout = async () => {
    resetUser()
    void router.push('/')
  }

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e: MediaQueryListEvent) => e.matches && setMobileSearchOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Close mobile search on route change
  useEffect(() => {
    const close = () => setMobileSearchOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  const chatActive = router.pathname === '/chat' || router.pathname.startsWith('/chat/')
  const notifActive =
    router.pathname === '/notification' || router.pathname.startsWith('/notification/')

  const unreadLabel = (n: number) => (n > 99 ? '99+' : String(n))

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/80 shadow-sm backdrop-blur-md">
        <div
          className={cn(
            'mx-auto flex h-14 w-full max-w-[1600px] items-center gap-2 px-3 sm:h-16 sm:px-4',
            topNav
              ? 'lg:grid lg:grid-cols-[minmax(0,auto)_minmax(14rem,34rem)_minmax(0,1fr)] lg:gap-5'
              : 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(16rem,36rem)_minmax(0,1fr)] lg:gap-4'
          )}
        >
          <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">
            {(showMenuButton || topNav) && (
              <Button
                variant="ghost"
                size="icon"
                className={cn(ICON_BTN, 'relative', topNav ? 'lg:hidden' : 'lg:hidden')}
                aria-label={
                  headerUnread > 0
                    ? `Open menu, ${unreadLabel(headerUnread)} unread`
                    : 'Open menu'
                }
                onClick={() => {
                  if (topNav) {
                    setBuyerDrawerOpen(true)
                    return
                  }
                  onMenuClick?.()
                }}
              >
                <Menu className={ICON} />
                {headerUnread > 0 ? (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-background" />
                ) : null}
              </Button>
            )}
            <div className={cn(topNav ? 'block' : 'lg:hidden')}>
              <SiteLogo collapsed={false} className="!p-1" />
            </div>

            {topNav && (
              <nav className="ml-0.5 hidden items-center md:flex">
                <TopCategoryMenu />
              </nav>
            )}
          </div>

          <div className="hidden min-w-0 justify-center lg:flex">
            <HomeSearch />
          </div>

          <div className="ml-auto flex min-w-0 items-center justify-end gap-0.5 sm:gap-1">
            <Button
              variant="ghost"
              size="icon"
              className={cn(ICON_BTN, 'lg:hidden')}
              aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
              aria-expanded={mobileSearchOpen}
              onClick={() => setMobileSearchOpen((v) => !v)}
            >
              {mobileSearchOpen ? <X className={ICON} /> : <Search className={ICON} />}
            </Button>

            {!topNav && (
              <Button
                variant="ghost"
                className="hidden h-9 gap-1.5 rounded-xl px-2.5 text-sm text-muted-foreground hover:bg-sky-500/10 hover:text-foreground sm:inline-flex sm:h-10 sm:px-3"
                aria-label="How it works"
                onClick={() => setHowItWorksOpen(true)}
              >
                <Info className="h-4 w-4 shrink-0" />
                <span className="hidden xl:inline">How it works</span>
              </Button>
            )}

            {!topNav ? <ThemeCycleButton className={ICON_BTN} iconClassName={ICON} /> : null}

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className={ICON_BTN}
                aria-label="Cart"
                onClick={() => {
                  void router.push('/cart')
                }}
              >
                <ShoppingCart className={ICON} />
              </Button>
              {cart.length > 0 && (
                <Badge className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center bg-sky-500 px-1 text-[10px]">
                  {cart.length > 99 ? '99+' : cart.length}
                </Badge>
              )}
            </div>

            {isLogin ? (
              <div className="relative hidden sm:block">
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    ICON_BTN,
                    chatActive && 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300'
                  )}
                  aria-label={
                    chatUnreadTotal > 0
                      ? `Chat, ${unreadLabel(chatUnreadTotal)} unread`
                      : 'Chat'
                  }
                  onClick={() => {
                    void router.push('/chat')
                  }}
                >
                  <MessageCircleMore className={ICON} />
                </Button>
                {chatUnreadTotal > 0 ? (
                  <Badge className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center bg-red-500 px-1 text-[10px]">
                    {unreadLabel(chatUnreadTotal)}
                  </Badge>
                ) : null}
              </div>
            ) : null}

            {isLogin ? (
              <div className="hidden sm:block">
                <NotificationPreview
                  unreadCount={notifUnread}
                  unreadLabel={unreadLabel}
                  active={notifActive}
                />
              </div>
            ) : null}

            <Button
              onClick={() => goCreateProduct(router, isLogin)}
              aria-label="Create listing"
              className={cn(
                'hidden h-10 rounded-xl bg-sky-500 text-white hover:bg-sky-600 lg:inline-flex',
                topNav ? 'w-10 p-0' : 'gap-1 px-3.5 text-sm font-semibold'
              )}
            >
              <Plus className="h-4 w-4" />
              {!topNav ? 'Create' : null}
            </Button>

            {isLogin ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative flex h-9 items-center gap-2 rounded-xl px-1.5 hover:bg-sky-500/10 sm:h-10 sm:px-2"
                    aria-label="Account menu"
                  >
                    <Avatar className="h-8 w-8 ring-1 ring-border sm:h-9 sm:w-9">
                      <AvatarImage src={GetAbosolutePathByRelative(avatarUrl, 'avatar')} />
                      <AvatarFallback>{username?.[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <span className="hidden text-sm font-medium xl:block">
                      {OmitMiddleString(String(username), 3)}
                    </span>
                    {headerUnread > 0 ? (
                      <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-background xl:hidden" />
                    ) : null}
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-56 overflow-y-auto"
                  align="end"
                  collisionPadding={8}
                >
                  <div className="mb-1 flex items-center gap-2 p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={GetAbosolutePathByRelative(avatarUrl, 'avatar')} />
                      <AvatarFallback>{username?.[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                      <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium">
                        <span className="truncate">{username}</span>
                        <AccountBadge type={userSettingQuery.data?.account_type} compact />
                      </p>
                      <p className="text-xs text-muted-foreground">Account</p>
                    </div>
                  </div>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Account
                    </DropdownMenuLabel>

                    <DropdownMenuItem asChild className="py-2.5 lg:hidden">
                      <Link
                        href="/create"
                        className="flex w-full items-center font-medium text-sky-600 focus:text-sky-600"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Create
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className={cn('py-2.5', !topNav && 'sm:hidden')}
                      onSelect={() => setHowItWorksOpen(true)}
                    >
                      <Info className="mr-2 h-4 w-4" />
                      How it works
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link href={`/profile/${username}`} className="flex w-full items-center">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/manage/${username}`} className="flex w-full items-center">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Manage
                      </Link>
                    </DropdownMenuItem>
                    {isSpecialAccount(userSettingQuery.data?.account_type) ? (
                      <DropdownMenuItem asChild>
                        <Link href="/ops" className="flex w-full items-center">
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Ops
                        </Link>
                      </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuItem asChild>
                      <Link
                        href={`/manage/${username}?tab=settings`}
                        className="flex w-full items-center"
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-xs text-muted-foreground">
                      Activity
                    </DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link href="/chat" className="flex w-full items-center">
                        <MessageCircleMore className="mr-2 h-4 w-4" />
                        Chat
                        {chatUnreadTotal > 0 ? (
                          <Badge className="ml-auto h-5 min-w-5 justify-center bg-red-500 px-1.5 text-[10px] hover:bg-red-500">
                            {unreadLabel(chatUnreadTotal)}
                          </Badge>
                        ) : null}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/notification" className="flex w-full items-center">
                        <Bell className="mr-2 h-4 w-4" />
                        Notifications
                        {notifUnread > 0 ? (
                          <Badge className="ml-auto h-5 min-w-5 justify-center bg-red-500 px-1.5 text-[10px] hover:bg-red-500">
                            {unreadLabel(notifUnread)}
                          </Badge>
                        ) : null}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/collect" className="flex w-full items-center">
                        <Heart className="mr-2 h-4 w-4" />
                        Favorites
                        {collectNumber > 0 ? (
                          <Badge className="ml-auto h-5 min-w-5 justify-center bg-sky-500 px-1.5 text-[10px] hover:bg-sky-500">
                            {collectNumber > 99 ? '99+' : collectNumber}
                          </Badge>
                        ) : null}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/following" className="flex w-full items-center">
                        <Users className="mr-2 h-4 w-4" />
                        Following
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/history" className="flex w-full items-center">
                        <History className="mr-2 h-4 w-4" />
                        History
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuGroup>
                    <LanguageSubmenu />
                    <ThemeSubmenu />
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem
                        className="text-red-500 focus:bg-red-500/10 focus:text-red-500"
                        onSelect={(e) => e.preventDefault()}
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                      </DropdownMenuItem>
                    </AlertDialogTrigger>

                    <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Log out of your account?</AlertDialogTitle>
                        <AlertDialogDescription>
                          You&apos;ll need to sign in again to access your account.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="gap-2 sm:gap-0">
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-500 hover:bg-red-600 focus:ring-red-500"
                          onClick={onClickLogout}
                        >
                          Log out
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button
                  variant="outline"
                  className="hidden h-9 rounded-xl px-3 text-sm sm:flex sm:h-10 sm:px-4"
                  onClick={() => goLogin(router)}
                >
                  Log in
                </Button>
                <Button
                  className="h-9 whitespace-nowrap rounded-xl bg-sky-500 px-3 text-sm font-semibold text-white hover:bg-sky-600 sm:h-10 sm:px-4"
                  onClick={() => {
                    void router.push('/register')
                  }}
                >
                  Sign up
                </Button>
              </div>
            )}
          </div>
        </div>

        {mobileSearchOpen && (
          <div className="border-t border-border bg-background/95 px-3 py-3 backdrop-blur-md lg:hidden">
            <HomeSearch autoFocus onNavigate={() => setMobileSearchOpen(false)} />
          </div>
        )}
      </header>

      <HowItWorksDialog
        open={howItWorksOpen}
        onOpenChange={setHowItWorksOpen}
        isLogin={isLogin}
      />

      {topNav ? (
        <TopNavDrawer open={buyerDrawerOpen} onOpenChange={setBuyerDrawerOpen} />
      ) : null}
    </>
  )
}

export default HomeHeader
