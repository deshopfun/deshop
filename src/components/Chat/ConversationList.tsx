import { useEffect, useState } from 'react'
import { AccountBadge } from '@/components/AccountBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GetAbosolutePathByRelative } from '@/utils/image'
import type { Conversation, ProfileType } from '@/utils/types'
import { isFlagOnline } from '@/utils/chatNavigate'
import { useSearchTyped } from '@/hooks/queries/useSearch'
import { useBlockedUsers, useToggleBlock } from '@/hooks/queries/useBlock'
import { Loader2, MessageCircleOff, Search, SquarePen, Trash2, Users } from 'lucide-react'
import { toPlainSnippet } from '@/utils/storyTime'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from './chatTime'

type Props = {
  conversations: Conversation[]
  followings: ProfileType[]
  selectedId: number | null
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  newChatOpen: boolean
  onNewChatOpenChange: (open: boolean) => void
  onSelectConversation: (id: number) => void
  onStartChatWithUser: (user: { uuid: string; username: string; avatar_url?: string; bio?: string }) => void
  onDeleteConversation: (id: number) => void
  loading?: boolean
}

export default function ConversationList({
  conversations,
  followings,
  selectedId,
  searchQuery,
  onSearchQueryChange,
  newChatOpen,
  onNewChatOpenChange,
  onSelectConversation,
  onStartChatWithUser,
  onDeleteConversation,
  loading = false,
}: Props) {
  const [peopleQuery, setPeopleQuery] = useState('')
  const [debouncedPeople, setDebouncedPeople] = useState('')
  const [tab, setTab] = useState<'people' | 'following' | 'blocked'>('people')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedPeople(peopleQuery.trim()), 300)
    return () => clearTimeout(t)
  }, [peopleQuery])

  useEffect(() => {
    if (!newChatOpen) {
      setPeopleQuery('')
      setDebouncedPeople('')
      setTab('people')
    }
  }, [newChatOpen])

  const peopleSearch = useSearchTyped(debouncedPeople, 'profiles', newChatOpen && tab === 'people')
  const blockedQuery = useBlockedUsers(newChatOpen && tab === 'blocked')
  const toggleBlock = useToggleBlock()

  const filteredConversations = !searchQuery.trim()
    ? conversations
    : conversations.filter((c) =>
        c.peer_username.toLowerCase().includes(searchQuery.toLowerCase())
      )

  const filteredFollowing = !peopleQuery.trim()
    ? followings
    : followings.filter((u) => u.username.toLowerCase().includes(peopleQuery.toLowerCase()))

  const searchedPeople = peopleSearch.data?.pages.flatMap((p) => p.profiles ?? []) ?? []

  return (
    <>
      <div className="space-y-3 shrink-0 border-b border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-muted-foreground">Chats</p>

          <Dialog open={newChatOpen} onOpenChange={onNewChatOpenChange}>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="New chat">
                <SquarePen className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>New message</DialogTitle>
              </DialogHeader>

              <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="people">People</TabsTrigger>
                  <TabsTrigger value="following">Following</TabsTrigger>
                  <TabsTrigger value="blocked">Blocked</TabsTrigger>
                </TabsList>

                <div className="relative mt-3">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={peopleQuery}
                    onChange={(e) => setPeopleQuery(e.target.value)}
                    placeholder={
                      tab === 'blocked'
                        ? 'Filter blocked users'
                        : tab === 'following'
                          ? 'Search following'
                          : 'Search any username'
                    }
                    className="h-9 pl-9"
                    autoFocus
                  />
                </div>

                <TabsContent value="people" className="mt-3 max-h-72 overflow-y-auto">
                  {!debouncedPeople ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      Search for anyone on DeShop to start a chat.
                    </p>
                  ) : peopleSearch.isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : searchedPeople.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No users found</p>
                  ) : (
                    <div className="space-y-1">
                      {searchedPeople.map((u) => (
                        <button
                          key={u.uuid}
                          type="button"
                          onClick={() => onStartChatWithUser(u)}
                          className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-muted"
                        >
                          <Avatar className="h-9 w-9 shrink-0">
                            <AvatarImage src={GetAbosolutePathByRelative(u.avatar_url, 'avatar')} />
                            <AvatarFallback>{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{u.username}</p>
                            {toPlainSnippet(u.bio) ? (
                              <p className="truncate text-xs text-muted-foreground">
                                {toPlainSnippet(u.bio)}
                              </p>
                            ) : null}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="following" className="mt-3 max-h-72 overflow-y-auto">
                  {filteredFollowing.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {followings.length === 0
                        ? "You're not following anyone yet"
                        : 'No matches'}
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {filteredFollowing.map((u) => (
                        <button
                          key={u.uuid}
                          type="button"
                          onClick={() => onStartChatWithUser(u)}
                          className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-muted"
                        >
                          <Avatar className="h-9 w-9 shrink-0">
                            <AvatarImage src={GetAbosolutePathByRelative(u.avatar_url, 'avatar')} />
                            <AvatarFallback>{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{u.username}</p>
                            {toPlainSnippet(u.bio) ? (
                              <p className="truncate text-xs text-muted-foreground">
                                {toPlainSnippet(u.bio)}
                              </p>
                            ) : null}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="blocked" className="mt-3 max-h-72 overflow-y-auto">
                  {blockedQuery.isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : (blockedQuery.data ?? []).length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      No blocked users
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {(blockedQuery.data ?? [])
                        .filter((u) =>
                          !peopleQuery.trim()
                            ? true
                            : u.username.toLowerCase().includes(peopleQuery.toLowerCase())
                        )
                        .map((u) => (
                          <div
                            key={u.uuid}
                            className="flex items-center gap-3 rounded-md px-2 py-2"
                          >
                            <Avatar className="h-9 w-9 shrink-0">
                              <AvatarImage
                                src={GetAbosolutePathByRelative(u.avatar_url, 'avatar')}
                              />
                              <AvatarFallback>
                                {u.username.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{u.username}</p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 rounded-lg text-xs"
                              disabled={toggleBlock.isPending}
                              onClick={() => void toggleBlock.mutateAsync(u.uuid)}
                            >
                              Unblock
                            </Button>
                          </div>
                        ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search conversations"
            className="h-9 pl-9"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading && conversations.length === 0 ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <MessageCircleOff className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm font-medium">No conversations yet</p>
            <p className="text-xs text-muted-foreground">
              Search people or message a seller from a product page.
            </p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2 gap-1.5 rounded-xl"
              onClick={() => onNewChatOpenChange(true)}
            >
              <Users className="h-3.5 w-3.5" />
              Find people
            </Button>
          </div>
        ) : (
          <div className="space-y-0.5 p-2">
            {filteredConversations.map((c) => {
              const active = c.conversation_id === selectedId
              const online = isFlagOnline(c.peer_online)
              return (
                <div
                  key={c.conversation_id}
                  className={cn(
                    'group flex items-center gap-2 rounded-xl px-2 py-2 transition-colors',
                    active ? 'bg-sky-500/10' : 'hover:bg-muted/70'
                  )}
                >
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    onClick={() => onSelectConversation(c.conversation_id)}
                  >
                    <div className="relative shrink-0">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={GetAbosolutePathByRelative(c.peer_avatar_url, 'avatar')}
                        />
                        <AvatarFallback>
                          {c.peer_username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {online ? (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-emerald-500" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex min-w-0 items-center gap-1.5 truncate text-sm font-semibold">
                          <span className="truncate">{c.peer_username}</span>
                          <AccountBadge type={c.peer_account_type} compact />
                        </p>
                        {c.last_message_time ? (
                          <span className="shrink-0 text-[10px] text-muted-foreground">
                            {formatRelativeTime(c.last_message_time)}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        <p className="truncate text-xs text-muted-foreground">
                          {c.last_message || 'No messages yet'}
                        </p>
                        {c.unread_count > 0 ? (
                          <Badge className="ml-auto h-5 min-w-5 shrink-0 justify-center rounded-full bg-sky-500 px-1.5 text-[10px] text-white hover:bg-sky-500">
                            {c.unread_count > 99 ? '99+' : c.unread_count}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100"
                        aria-label="Delete conversation"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete conversation?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This hides the chat from your list. You can start chatting again later.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="rounded-xl bg-destructive hover:bg-destructive/90"
                          onClick={() => onDeleteConversation(c.conversation_id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
