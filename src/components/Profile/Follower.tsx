import { ProfileType } from '@/utils/types'
import { GetAbosolutePathByRelative } from '@/utils/image'
import Link from 'next/link'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Users } from 'lucide-react'

interface Props {
  uuid?: string
  followers?: ProfileType[]
}

const ProfileFollower = ({ followers }: Props) => {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Followers
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {followers?.length
            ? `${followers.length} follower${followers.length === 1 ? '' : 's'}`
            : 'No followers yet'}
        </p>
      </div>

      {followers && followers.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="divide-y divide-border">
            {followers.map((u) => (
              <Link
                key={u.uuid}
                href={`/profile/${u.username}`}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40 sm:px-5"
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
                  <p className="truncate text-sm font-semibold text-foreground">{u.username}</p>
                  {u.bio ? (
                    <p className="truncate text-xs text-muted-foreground">{u.bio}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">View profile</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <Users className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-foreground">No followers yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            People who follow this profile will appear here.
          </p>
        </div>
      )}
    </div>
  )
}

export default ProfileFollower
