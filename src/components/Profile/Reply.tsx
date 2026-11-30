import { ReplyType } from '@/utils/types'
import { MessageSquare } from 'lucide-react'

interface Props {
  uuid?: string
  reply?: ReplyType[]
}

const ProfileReply = ({ reply }: Props) => {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Replies
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {reply?.length
            ? `${reply.length} repl${reply.length === 1 ? 'y' : 'ies'}`
            : 'No replies yet'}
        </p>
      </div>

      {reply && reply.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reply.map((_, index) => (
            <div
              key={index}
              className="min-h-24 rounded-2xl border border-border bg-card p-4"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-medium text-foreground">No replies yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Public replies from this user will show up here.
          </p>
        </div>
      )}
    </div>
  )
}

export default ProfileReply
