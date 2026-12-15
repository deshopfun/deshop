import { useEffect, useState } from 'react'
import { useSnackPresistStore } from '@/lib'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { GetAbosolutePathByRelative } from '@/utils/image'
import Link from 'next/link'
import { useShallow } from 'zustand/react/shallow'
import { useRecommendToFollow, useToggleFollow } from '@/hooks/queries/useFollow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import ContactSellerButton from '@/components/Chat/ContactSellerButton'
import { toPlainSnippet } from '@/utils/storyTime'

const SKELETON_ROWS = 3

const WhoToFollow = () => {
  const [followingUuids, setFollowingUuids] = useState<Set<string>>(new Set())
  const recommendQuery = useRecommendToFollow(5)
  const toggleFollow = useToggleFollow()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const users = recommendQuery.data ?? []
  const loading = recommendQuery.isLoading
  const loadError = recommendQuery.isError

  useEffect(() => {
    if (recommendQuery.isError) {
      setSnackSeverity('error')
      setSnackMessage(
        (recommendQuery.error as Error)?.message ||
          'Something went wrong. Please try again.'
      )
      setSnackOpen(true)
    }
  }, [
    recommendQuery.isError,
    recommendQuery.error,
    setSnackSeverity,
    setSnackMessage,
    setSnackOpen,
  ])

  const onToggleFollow = async (uuid: string) => {
    if (toggleFollow.isPending) return

    const isFollowing = followingUuids.has(uuid)
    try {
      await toggleFollow.mutateAsync(uuid)
      setFollowingUuids((prev) => {
        const next = new Set(prev)
        if (isFollowing) next.delete(uuid)
        else next.add(uuid)
        return next
      })
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Something went wrong. Please try again.'))
      setSnackOpen(true)
      console.error(e)
    }
  }

  if (loadError && !loading && users.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-semibold text-foreground">Who to follow</h2>
        <p className="mt-2 text-sm text-muted-foreground">Couldn&apos;t load suggestions.</p>
      </section>
    )
  }

  if (!loading && users.length === 0) return null

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold tracking-tight text-foreground">Who to follow</h2>
      <div className="mt-4 space-y-1">
        {loading
          ? Array.from({ length: SKELETON_ROWS }).map((_, i) => (
              <div key={i} className="flex animate-pulse items-center gap-3 py-2.5">
                <div className="size-10 shrink-0 rounded-full bg-muted" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-24 rounded bg-muted" />
                  <div className="h-2.5 w-32 rounded bg-muted" />
                </div>
                <div className="h-8 w-16 shrink-0 rounded bg-muted" />
              </div>
            ))
          : users.map((u, idx) => {
              const isFollowing = followingUuids.has(u.uuid)
              const bio = toPlainSnippet(u.bio)
              return (
                <div
                  key={u.uuid}
                  className={`flex items-center gap-3 py-2.5 ${
                    idx < users.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <Link
                    href={`/profile/${u.username}`}
                    className="group flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Avatar className="size-10 shrink-0 overflow-hidden border border-border">
                      <AvatarImage
                        src={GetAbosolutePathByRelative(u.avatar_url, 'avatar')}
                        alt={u.username}
                      />
                      <AvatarFallback className="bg-muted text-xs font-medium">
                        {(u.username || '?')[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground group-hover:text-sky-500">
                        {u.username}
                      </p>
                      {bio ? (
                        <p className="truncate text-xs text-muted-foreground">{bio}</p>
                      ) : null}
                    </div>
                  </Link>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <ContactSellerButton peerUuid={u.uuid} label="Message" size="sm" />
                    <Button
                      size="sm"
                      variant={isFollowing ? 'outline' : 'default'}
                      onClick={() => onToggleFollow(u.uuid)}
                      disabled={toggleFollow.isPending && toggleFollow.variables === u.uuid}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                  </div>
                </div>
              )
            })}
      </div>
    </section>
  )
}

export default WhoToFollow
