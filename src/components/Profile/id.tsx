import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { PROFILE_TAB_DATAS } from '@/packages/constants'
import { useEffect, useState } from 'react'
import { useProfileByUsername } from '@/hooks/queries/useProfile'

import ProfileProduct from './Product'
import EditProfileDialog from '@/components/Dialog/EditProfileDialog'
import TipDialog from '@/components/Dialog/TipDialog'
import ProfileReply from './Reply'
import ProfileFollower from './Follower'

import { AccountBadge, isSpecialAccount } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CheckCircle2,
  Coins,
  Edit,
  Mail,
  Package,
  Share2,
  ShoppingBag,
  Star,
  TrendingUp,
  User,
  UserMinus,
  UserPlus,
} from 'lucide-react'
import ContactSellerButton from '@/components/Chat/ContactSellerButton'
import { ProfileStatsType, ProfileType } from '@/utils/types'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { cn } from '@/lib/utils'
import WhoToFollow from './WhoToFollow'
import { useShallow } from 'zustand/react/shallow'
import { SOCIALS, ResolvedSocial, resolveSocial, pickSocials } from '@/utils/social'
import ShareProfileDialog from '../Dialog/Shareprofiledialog'
import { useRecommendToFollow, useToggleFollow } from '@/hooks/queries/useFollow'
import { goLogin } from '@/utils/authRoute'
import { toPlainSnippet } from '@/utils/storyTime'

const chipClass =
  'inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:border-sky-500/40 hover:text-sky-500'

const SocialLinks = ({
  profile,
  onCopy,
}: {
  profile?: ProfileType
  onCopy: (text: string) => void
}) => {
  if (!profile) return null

  const list = SOCIALS.map((cfg) => ({ cfg, link: resolveSocial(cfg, profile[cfg.key]) })).filter(
    (x): x is { cfg: (typeof SOCIALS)[number]; link: ResolvedSocial } => !!x.link
  )
  if (!list.length) return null

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {list.map(({ cfg, link }) => {
        const Icon = cfg.icon
        const content = (
          <>
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{cfg.label}</span>
          </>
        )

        if (link.copy) {
          return (
            <button
              key={cfg.key}
              type="button"
              className={chipClass}
              aria-label={`Copy ${cfg.label} username`}
              title={`${cfg.label}: ${link.copy} (click to copy)`}
              onClick={() => onCopy(link.copy!)}
            >
              {content}
            </button>
          )
        }

        return (
          <a
            key={cfg.key}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            aria-label={cfg.label}
            title={cfg.label}
            className={chipClass}
          >
            {content}
          </a>
        )
      })}
    </div>
  )
}

const StatCell = ({
  value,
  label,
  onClick,
}: {
  value: number | string
  label: string
  onClick?: () => void
}) => {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'rounded-xl border border-border bg-muted/30 px-3 py-4 text-center transition-colors',
        onClick && 'hover:border-sky-500/40 hover:bg-sky-500/5'
      )}
    >
      <p className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
    </Comp>
  )
}

function formatMoney(currency: string | undefined, amount?: string) {
  const value = (amount || '').trim()
  if (!value) return '—'
  const code = (currency || 'USD').toUpperCase()
  return `${code} ${value}`
}

function MarketplaceStats({ stats }: { stats?: ProfileStatsType }) {
  if (!stats) return null

  const items = [
    {
      icon: CheckCircle2,
      label: 'Completed orders',
      value: String(stats.completed_order_count ?? 0),
      hint:
        Number(stats.paid_order_count) > 0 && stats.fulfillment_rate
          ? `${stats.fulfillment_rate}% fulfillment · ${stats.refund_rate || '0.0'}% refund`
          : `${stats.paid_order_count ?? 0} paid`,
    },
    {
      icon: TrendingUp,
      label: 'Completed volume',
      value: formatMoney(stats.currency, stats.completed_volume),
      hint: `Paid volume ${formatMoney(stats.currency, stats.trading_volume)}`,
    },
    {
      icon: ShoppingBag,
      label: 'Orders',
      value: String(stats.order_count ?? 0),
      hint: 'Excludes voided / refunded',
    },
    {
      icon: Package,
      label: 'Units sold',
      value: String(stats.units_sold ?? 0),
      hint: 'From paid orders',
    },
    {
      icon: Star,
      label: 'Rating',
      value:
        Number(stats.rating_count) > 0 ? String(stats.rating_average || '0') : '—',
      hint: `${stats.rating_count ?? 0} reviews`,
    },
  ]

  return (
    <div className="mt-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">Marketplace</h2>
          {(stats.completed_order_count ?? 0) < 3 && (
            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              New seller
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Public seller performance</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-muted/30 px-3.5 py-3.5"
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wide">
                  {item.label}
                </span>
              </div>
              <p className="mt-2.5 truncate text-xl font-semibold tracking-tight text-foreground">
                {item.value}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">{item.hint}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const ProfileDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const tab = typeof router.query.tab === 'string' ? router.query.tab : ''

  const [activeTab, setActiveTab] = useState('products')
  const [openEditProfileDialog, setOpenEditProfileDialog] = useState<boolean>(false)
  const [openTipDialog, setOpenTipDialog] = useState<boolean>(false)
  const [openShareDialog, setOpenShareDialog] = useState<boolean>(false)

  const { uuid, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      uuid: state.uuid,
      isLogin: state.isLogin,
    }))
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const toast = (severity: 'error' | 'success', msg: string) => {
    setSnackSeverity(severity)
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const profileQuery = useProfileByUsername(id, router.isReady && !!id)
  const user = profileQuery.data
  const loading = !router.isReady || (profileQuery.isLoading && !user)

  useEffect(() => {
    if (profileQuery.isError) {
      toast(
        'error',
        (profileQuery.error as Error)?.message ||
          'Something went wrong. Please try again.'
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileQuery.isError, profileQuery.error])

  useEffect(() => {
    if (tab) {
      const matchedTab = PROFILE_TAB_DATAS.find((item) => item.tabId === tab)
      setActiveTab(matchedTab?.tabId || 'products')
    }
  }, [tab])

  useEffect(() => {
    if (loading || !user) return
    const hash = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') : ''
    if (!hash.startsWith('collection-')) return
    setActiveTab('products')
    const t = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    return () => window.clearTimeout(t)
  }, [loading, user, id])

  const handleTabChange = (value: string) => {
    router.replace({
      pathname: router.pathname,
      query: { ...router.query, tab: value },
    })
    setActiveTab(value)
  }

  const onCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('success', `Copied: ${text}`)
    } catch {
      toast('error', 'Copy failed. Please copy it manually.')
    }
  }

  const isOwnProfile = !!uuid && uuid === user?.profile?.uuid
  const isFollowing = Boolean(
    uuid && user?.followers?.some((f) => f.uuid === uuid)
  )
  const toggleFollow = useToggleFollow()
  const recommendQuery = useRecommendToFollow(5, isLogin)
  const wallets = user?.wallets ?? []
  const canTip = !isOwnProfile && wallets.length > 0
  // Only reserve the side column when there are (or may soon be) suggestions.
  const showSidebar =
    isLogin && (recommendQuery.isLoading || (recommendQuery.data?.length ?? 0) > 0)
  const bioPlain = toPlainSnippet(user?.profile?.bio)

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="size-20 animate-pulse rounded-full bg-muted sm:size-28" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
              <div className="h-4 w-64 animate-pulse rounded bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            </div>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <div className={cn('grid grid-cols-1 gap-6 sm:gap-8', showSidebar && 'lg:grid-cols-12')}>
        <div className={cn('min-w-0 space-y-6 sm:space-y-8', showSidebar && 'lg:col-span-8')}>
          <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="h-24 bg-gradient-to-br from-sky-500/25 via-sky-500/10 to-transparent sm:h-28" />
            <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
              <div className="-mt-10 flex flex-col gap-5 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex min-w-0 items-end gap-4 sm:gap-5">
                  <Avatar className="size-20 shrink-0 overflow-hidden border-4 border-card shadow-lg sm:size-28">
                    <AvatarImage
                      src={GetAbosolutePathByRelative(user?.profile?.avatar_url, 'avatar')}
                      alt={user?.profile?.username}
                    />
                    <AvatarFallback className="bg-muted">
                      <User className="size-10 text-muted-foreground sm:size-14" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 pb-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <h1 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        {user?.profile?.username || '—'}
                      </h1>
                      <AccountBadge type={user?.profile?.account_type} />
                    </div>
                    {user?.profile?.email && !isSpecialAccount(user?.profile?.account_type) ? (
                      <p className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{user.profile.email}</span>
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isOwnProfile ? (
                    <>
                      <Button
                        variant={isFollowing ? 'outline' : 'default'}
                        className="gap-2"
                        disabled={toggleFollow.isPending || !user?.profile?.uuid}
                        onClick={() => {
                          if (!isLogin) {
                            goLogin(router, router.asPath)
                            return
                          }
                          if (!user?.profile?.uuid) return
                          toggleFollow.mutate(user.profile.uuid)
                        }}
                      >
                        {isFollowing ? (
                          <>
                            <UserMinus className="h-4 w-4" />
                            Following
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-4 w-4" />
                            Follow
                          </>
                        )}
                      </Button>
                      <ContactSellerButton
                        peerUuid={user?.profile?.uuid}
                        label="Message"
                        size="default"
                      />
                    </>
                  ) : null}
                  {canTip && (
                    <Button
                      onClick={() => setOpenTipDialog(true)}
                      className="gap-2 bg-amber-500 text-white hover:bg-amber-600"
                    >
                      <Coins className="h-4 w-4" />
                      Tip
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Share profile"
                    title="Share profile"
                    onClick={() => setOpenShareDialog(true)}
                    disabled={!user?.profile?.username}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                  {isOwnProfile && (
                    <Button onClick={() => setOpenEditProfileDialog(true)} className="gap-2">
                      <Edit className="h-4 w-4" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </div>

              {bioPlain ? (
                <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {bioPlain}
                </p>
              ) : null}

              <SocialLinks profile={user?.profile} onCopy={onCopyText} />

              <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-8 sm:gap-4">
                <StatCell
                  value={user?.followers?.length || 0}
                  label="Followers"
                  onClick={() => handleTabChange('followers')}
                />
                <StatCell
                  value={user?.followings?.length || 0}
                  label="Following"
                  onClick={() => handleTabChange('following')}
                />
                <StatCell
                  value={user?.stats?.product_count ?? user?.products?.length ?? 0}
                  label="Products"
                  onClick={() => handleTabChange('products')}
                />
              </div>

              <MarketplaceStats stats={user?.stats} />
            </div>
          </section>

          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList
              className="mb-6 grid h-11 w-full rounded-xl bg-muted/50 p-1"
              style={{ gridTemplateColumns: `repeat(${PROFILE_TAB_DATAS.length}, minmax(0, 1fr))` }}
            >
              {PROFILE_TAB_DATAS.map((item) => (
                <TabsTrigger
                  key={item.id}
                  value={item.tabId}
                  className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm"
                >
                  {item.title}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="products" className="mt-0">
              <ProfileProduct
                uuid={user?.profile?.uuid}
                username={user?.profile?.username}
                products={user?.products}
                collections={user?.collections}
              />
            </TabsContent>

            <TabsContent value="replies" className="mt-0">
              <ProfileReply uuid={user?.profile?.uuid} />
            </TabsContent>

            <TabsContent value="followers" className="mt-0">
              <ProfileFollower
                title="Followers"
                emptyTitle="No followers yet"
                emptyHint="People who follow this profile will appear here."
                users={user?.followers}
              />
            </TabsContent>

            <TabsContent value="following" className="mt-0 space-y-3">
              {isOwnProfile ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3.5 py-3">
                  <p className="text-sm text-muted-foreground">
                    See new listings from people you follow.
                  </p>
                  <Button asChild size="sm" variant="outline" className="h-8 shrink-0 rounded-lg">
                    <Link href="/following">Open feed</Link>
                  </Button>
                </div>
              ) : null}
              <ProfileFollower
                title="Following"
                emptyTitle="Not following anyone yet"
                emptyHint="Accounts this profile follows will appear here."
                users={user?.followings}
                canUnfollow={isOwnProfile}
              />
            </TabsContent>
          </Tabs>
        </div>

        {showSidebar && (
          <aside className="min-w-0 lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
            <WhoToFollow />
          </aside>
        )}
      </div>

      <EditProfileDialog
        avatarUrl={user?.profile?.avatar_url}
        username={user?.profile?.username}
        bio={user?.profile?.bio}
        socials={pickSocials(user?.profile)}
        openDialog={openEditProfileDialog}
        setOpenDialog={setOpenEditProfileDialog}
      />

      <TipDialog
        open={openTipDialog}
        onOpenChange={setOpenTipDialog}
        username={user?.profile?.username}
        avatarUrl={user?.profile?.avatar_url}
        wallets={wallets}
      />

      <ShareProfileDialog
        open={openShareDialog}
        onOpenChange={setOpenShareDialog}
        username={user?.profile?.username}
        avatarUrl={user?.profile?.avatar_url}
        bio={bioPlain}
        followers={user?.followers?.length ?? 0}
        followings={user?.followings?.length ?? 0}
        products={user?.products?.length ?? 0}
      />
    </div>
  )
}

export default ProfileDetails
