import { useRef, useState } from 'react'
import { AccountBadge } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { GetAbosolutePathByRelative } from '@/utils/image'
import type { Conversation, ConversationMessage } from '@/utils/types'
import { isFlagOnline } from '@/utils/chatNavigate'
import MessageContent from './MessageContent'
import ReportUserDialog from './ReportUserDialog'
import ChatRefundOrdersDialog from './ChatRefundOrdersDialog'
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Check,
  CheckCheck,
  Flag,
  ImagePlus,
  Loader2,
  MessageCircle,
  MoreVertical,
  Send,
  SquarePen,
  UserPlus,
  UserMinus,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { RefObject } from 'react'
import { cn } from '@/lib/utils'
import { formatTime } from './chatTime'
import { useAISupportDraft } from '@/hooks/queries/useAI'

type Props = {
  selected: Conversation | undefined
  messages: ConversationMessage[]
  uuid?: string
  draft: string
  onDraftChange: (value: string) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onSend: () => void
  onSendImage: (file: File) => void
  onRetryMessage: (message: ConversationMessage) => void
  onBackToList: () => void
  onOpenProfile: (username: string) => void
  onOpenNewChat: () => void
  onToggleFollow: () => void
  onToggleBlock: () => void
  followPending?: boolean
  blockPending?: boolean
  imageUploading?: boolean
  peerTyping?: boolean
  scrollRef: RefObject<HTMLDivElement | null>
  loading?: boolean
}

export default function ChatThread({
  selected,
  messages,
  uuid,
  draft,
  onDraftChange,
  onKeyDown,
  onSend,
  onSendImage,
  onRetryMessage,
  onBackToList,
  onOpenProfile,
  onOpenNewChat,
  onToggleFollow,
  onToggleBlock,
  followPending = false,
  blockPending = false,
  imageUploading = false,
  peerTyping = false,
  scrollRef,
  loading = false,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [reportOpen, setReportOpen] = useState(false)
  const [blockConfirmOpen, setBlockConfirmOpen] = useState(false)
  const [refundOrdersOpen, setRefundOrdersOpen] = useState(false)
  const supportDraft = useAISupportDraft()

  if (!selected) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-center">
        <div className="max-w-xs">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <MessageCircle className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="mb-1 font-medium">Select a conversation</p>
          <p className="mb-4 text-sm text-muted-foreground">
            Choose someone from the list, search people, or message a seller from a product page.
          </p>
          <Button size="sm" variant="outline" onClick={onOpenNewChat} className="gap-1.5">
            <SquarePen className="h-3.5 w-3.5" />
            New chat
          </Button>
        </div>
      </div>
    )
  }

  const online = isFlagOnline(selected.peer_online)
  const following = isFlagOnline(selected.peer_following)

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onBackToList}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <button
          type="button"
          className="relative shrink-0"
          onClick={() => onOpenProfile(selected.peer_username)}
        >
          <Avatar className="h-9 w-9">
            <AvatarImage src={GetAbosolutePathByRelative(selected.peer_avatar_url, 'avatar')} />
            <AvatarFallback>{selected.peer_username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          {online ? (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-emerald-500" />
          ) : null}
        </button>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenProfile(selected.peer_username)}
            className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium hover:underline"
          >
            <span className="truncate">{selected.peer_username}</span>
            <AccountBadge type={selected.peer_account_type} compact />
          </button>
          <p className="text-xs text-muted-foreground">
            {peerTyping ? 'Typing…' : online ? 'Online' : 'Offline'}
          </p>
        </div>

        <Button
          size="sm"
          variant={following ? 'outline' : 'default'}
          className="hidden h-8 gap-1.5 rounded-xl sm:inline-flex"
          disabled={followPending}
          onClick={onToggleFollow}
        >
          {following ? <UserMinus className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
          {following ? 'Following' : 'Follow'}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Chat actions">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem className="sm:hidden" onClick={onToggleFollow} disabled={followPending}>
              {following ? (
                <>
                  <UserMinus className="mr-2 h-4 w-4" /> Unfollow
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" /> Follow
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenProfile(selected.peer_username)}>
              View profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRefundOrdersOpen(true)}>
              <RotateCcw className="mr-2 h-4 w-4" /> Orders &amp; Refunds
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setReportOpen(true)}>
              <Flag className="mr-2 h-4 w-4" /> Report
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => setBlockConfirmOpen(true)}
              disabled={blockPending}
            >
              <Ban className="mr-2 h-4 w-4" /> Block user
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {loading && messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-10 animate-pulse rounded-2xl bg-muted',
                  i % 2 === 0 ? 'w-[55%] self-start' : 'w-[45%] self-end'
                )}
              />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center">
            <div className="max-w-xs">
              <Avatar className="mx-auto mb-4 h-16 w-16">
                <AvatarImage src={GetAbosolutePathByRelative(selected.peer_avatar_url, 'avatar')} />
                <AvatarFallback>{selected.peer_username.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <p className="mb-1 font-medium">{selected.peer_username}</p>
              <p className="text-sm text-muted-foreground">
                This is the start of your conversation. Say hi.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m, idx) => {
              const isMe = m.sender_uuid === uuid
              const prevSameSender = idx > 0 && messages[idx - 1].sender_uuid === m.sender_uuid
              const isFailed = isMe && m.message_status === 'failed'
              const isImage = m.content_type === 'image'

              return (
                <div key={`${m.message_id}-${m.client_message_id}-${idx}`} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] ${prevSameSender ? 'mt-1' : 'mt-2'}`}>
                    <div
                      className={cn(
                        'text-sm',
                        isImage
                          ? 'overflow-hidden rounded-2xl'
                          : 'rounded-2xl px-4 py-2',
                        isFailed
                          ? 'bg-destructive/10 text-destructive rounded-br-md'
                          : isMe
                            ? isImage
                              ? ''
                              : 'rounded-br-md bg-sky-500 text-white'
                            : isImage
                              ? ''
                              : 'rounded-bl-md bg-muted'
                      )}
                    >
                      <MessageContent
                        content={m.content}
                        contentType={m.content_type}
                        inverse={isMe && !isImage && !isFailed}
                      />
                    </div>
                    <div
                      className={cn(
                        'mt-1 flex items-center gap-1 text-xs',
                        isFailed ? 'text-destructive' : 'text-muted-foreground',
                        isMe ? 'justify-end' : 'justify-start'
                      )}
                    >
                      {isFailed ? (
                        <button
                          type="button"
                          onClick={() => onRetryMessage(m)}
                          className="flex items-center gap-1 hover:underline"
                        >
                          <AlertCircle className="h-3 w-3" />
                          Failed · Tap to retry
                        </button>
                      ) : (
                        <>
                          <span>{formatTime(m.create_time)}</span>
                          {isMe ? (
                            m.message_status === 'sending' ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <CheckCheck
                                className={cn(
                                  'h-3 w-3',
                                  m.message_status === 'read' ? 'text-sky-500' : ''
                                )}
                              />
                            )
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            {peerTyping ? (
              <p className="pl-1 text-xs text-muted-foreground">
                {selected.peer_username} is typing…
              </p>
            ) : null}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border bg-card p-3">
        <div className="mb-2 flex justify-end">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 gap-1 rounded-full px-2 text-xs text-muted-foreground hover:text-sky-600"
            disabled={supportDraft.isPending || !draft.trim()}
            title="AI polish (optional)"
            onClick={async () => {
              try {
                const data = await supportDraft.mutateAsync({
                  context: draft.trim(),
                  tone: 'helpful',
                })
                if (data.reply) onDraftChange(data.reply)
              } catch {
                // Soft-fail: chat send flow unchanged
              }
            }}
          >
            {supportDraft.isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            AI polish
          </Button>
        </div>
        <div className="flex items-end gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) onSendImage(file)
            }}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-10 w-10 shrink-0 rounded-full"
            disabled={imageUploading}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Send image"
          >
            {imageUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
          </Button>
          <Input
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type a message"
            className="h-10 flex-1 rounded-full bg-background px-4"
          />
          <Button
            size="icon"
            className="h-10 w-10 shrink-0 rounded-full bg-sky-500 text-white hover:bg-sky-600"
            onClick={onSend}
            disabled={!draft.trim() || imageUploading}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ReportUserDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        peerUuid={selected.peer_uuid}
        peerUsername={selected.peer_username}
      />

      <ChatRefundOrdersDialog
        open={refundOrdersOpen}
        onOpenChange={setRefundOrdersOpen}
        peerUuid={selected.peer_uuid}
        peerUsername={selected.peer_username}
      />

      <AlertDialog open={blockConfirmOpen} onOpenChange={setBlockConfirmOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Block @{selected.peer_username}?</AlertDialogTitle>
            <AlertDialogDescription>
              You won&apos;t be able to message each other. You can unblock them later from New
              message → Blocked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive hover:bg-destructive/90"
              onClick={() => {
                onToggleBlock()
                setBlockConfirmOpen(false)
              }}
            >
              Block
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
