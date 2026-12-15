import { ProfileType } from '@/utils/types'
import { GetAbosolutePathByRelative } from '@/utils/image'
import Link from 'next/link'
import { AccountBadge } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Loader2, UserMinus, Users } from 'lucide-react'
import { useToggleFollow } from '@/hooks/queries/useFollow'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { toPlainSnippet } from '@/utils/storyTime'

interface Props {
  title: string
  emptyTitle: string
  emptyHint: string
  users?: ProfileType[]
  /** Show unfollow on each row (own Following tab). */
  canUnfollow?: boolean
}

const ProfileFollower = ({ title, emptyTitle, emptyHint, users, canUnfollow }: Props) => {
  const toggleFollow = useToggleFollow()
  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const onUnfollow = async (uuid: string) => {
    if (!uuid || toggleFollow.isPending) return
    try {
      await toggleFollow.mutateAsync(uuid)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Something went wrong. Please try again.'))
      setSnackOpen(true)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {users?.length
            ? `${users.length} ${users.length === 1 ? 'person' : 'people'}`
            : emptyTitle}
        </p>
      </div>

      {users && users.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="divide-y divide-border">
            {users.map((u) => {
              const bio = toPlainSnippet(u.bio)
              return (
              <div
                key={u.uuid}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5"
              >
                <Link
                  href={`/profile/${u.username}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <Avatar className="size-11 shrink-0 overflow-hidden border border-border">
                    <AvatarImage
                      src={GetAbosolutePathByRelative(u.avatar_url, 'avatar')}
                      alt={u.username}
                    />
                    <AvatarFallback className="bg-muted text-sm font-medium">
                      {(u.username || '?')[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                      <span className="truncate">{u.username}</span>
                      <AccountBadge type={u.account_type} compact />
                    </p>
                    {bio ? (
                      <p className="truncate text-xs text-muted-foreground">{bio}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">View profile</p>
                    )}
                  </div>
                </Link>
                {canUnfollow && u.uuid ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0 gap-1.5"
                    disabled={toggleFollow.isPending && toggleFollow.variables === u.uuid}
                    onClick={() => void onUnfollow(u.uuid)}
                  >
                    {toggleFollow.isPending && toggleFollow.variables === u.uuid ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UserMinus className="h-3.5 w-3.5" />
                    )}
                    Unfollow
                  </Button>
                ) : null}
              </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-foreground">{emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>
        </div>
      )}
    </div>
  )
}

export default ProfileFollower
