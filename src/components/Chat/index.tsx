import { useRef, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/router'
import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MessageCircle, Lock, WifiOff, Loader2 } from 'lucide-react'
import { Conversation, ConversationMessage, ProfileType } from '@/utils/types'
import { useChatSocket } from '@/hooks/useChatSocket'
import { useShallow } from 'zustand/react/shallow'
import {
  chatKeys,
  useChatConversations,
  useChatFollowings,
  useChatMessages,
  useCreateConversation,
  useDeleteConversation,
  useSendChatMessage,
} from '@/hooks/queries/useChat'
import { useToggleFollow } from '@/hooks/queries/useFollow'
import { useToggleBlock } from '@/hooks/queries/useBlock'
import { useQueryClient } from '@tanstack/react-query'
import ConversationList from './ConversationList'
import ChatThread from './ChatThread'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { isFlagOnline } from '@/utils/chatNavigate'
import { uploadFiles } from '@/utils/upload'

const Chat = () => {
  const router = useRouter()

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [followings, setFollowings] = useState<ProfileType[]>([])
  const [messagesByConversation, setMessagesByConversation] = useState<
    Record<string, ConversationMessage[]>
  >({})
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileView, setMobileView] = useState<'list' | 'thread'>('list')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [peerTyping, setPeerTyping] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const lastReadMessageIdRef = useRef<number | null>(null)
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const peerTypingClearRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const openingPeerRef = useRef<string | null>(null)

  const selected = conversations?.find((c) => c.conversation_id === selectedId)
  const messages = selectedId ? (messagesByConversation[selectedId] ?? []) : []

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

  const queryClient = useQueryClient()
  const conversationsQuery = useChatConversations(isLogin && router.isReady)
  const followingsQuery = useChatFollowings(isLogin && router.isReady)
  const messagesQuery = useChatMessages(selectedId, isLogin && selectedId != null)
  const createConversation = useCreateConversation()
  const deleteConversation = useDeleteConversation()
  const sendChatMessage = useSendChatMessage()
  const toggleFollow = useToggleFollow()
  const toggleBlock = useToggleBlock()

  useEffect(() => {
    if (conversationsQuery.data) setConversations(conversationsQuery.data)
  }, [conversationsQuery.data])

  useEffect(() => {
    if (followingsQuery.data) setFollowings(followingsQuery.data)
  }, [followingsQuery.data])

  useEffect(() => {
    if (selectedId == null || !messagesQuery.data) return
    setMessagesByConversation((prev) => {
      const local = prev[selectedId] ?? []
      const pending = local.filter(
        (m) => m.message_status === 'sending' || m.message_status === 'failed'
      )
      const serverClientIds = new Set(
        messagesQuery.data.map((m) => m.client_message_id).filter(Boolean)
      )
      const keepPending = pending.filter(
        (m) => !m.client_message_id || !serverClientIds.has(m.client_message_id)
      )
      return { ...prev, [selectedId]: [...messagesQuery.data, ...keepPending] }
    })
  }, [selectedId, messagesQuery.dataUpdatedAt, messagesQuery.data])

  useEffect(() => {
    const err = conversationsQuery.error || followingsQuery.error || messagesQuery.error
    if (!err) return
    setSnackSeverity('error')
    setSnackMessage(getErrorMessage(err, 'Something went wrong. Please try again.'))
    setSnackOpen(true)
  }, [
    conversationsQuery.error,
    followingsQuery.error,
    messagesQuery.error,
    setSnackSeverity,
    setSnackMessage,
    setSnackOpen,
  ])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, peerTyping])

  useEffect(() => {
    setPeerTyping(false)
    setDraft('')
  }, [selectedId])

  const onSelectConversation = useCallback(
    async (id: number) => {
      setSelectedId(id)
      setMobileView('thread')
      setConversations((prev) => {
        const next = prev.map((c) => (c.conversation_id === id ? { ...c, unread_count: 0 } : c))
        queryClient.setQueryData(chatKeys.conversations, next)
        return next
      })
    },
    [queryClient]
  )

  const onStartChatWithUser = useCallback(
    async (u: { uuid: string; username: string; avatar_url?: string; bio?: string }) => {
      const existing = conversations?.find((c) => c.peer_uuid === u.uuid)

      if (existing) {
        await onSelectConversation(existing.conversation_id)
        setNewChatOpen(false)
        return
      }

      try {
        const updatedConversations = await createConversation.mutateAsync(u.uuid)
        setConversations(updatedConversations)

        const created = updatedConversations.find((c) => c.peer_uuid === u.uuid)

        if (created) {
          await onSelectConversation(created.conversation_id)
        }

        setNewChatOpen(false)
      } catch (e) {
        setSnackSeverity('error')
        setSnackMessage(getErrorMessage(e, 'Could not start chat'))
        setSnackOpen(true)
        console.error(e)
      }
    },
    [
      conversations,
      createConversation,
      onSelectConversation,
      setSnackMessage,
      setSnackOpen,
      setSnackSeverity,
    ]
  )

  useEffect(() => {
    if (!router.isReady || !isLogin || createConversation.isPending) return
    const peer = typeof router.query.peer === 'string' ? router.query.peer.trim() : ''
    if (!peer || peer === uuid) return
    if (openingPeerRef.current === peer) return

    const existing = conversations.find((c) => c.peer_uuid === peer)
    if (existing) {
      openingPeerRef.current = peer
      void onSelectConversation(existing.conversation_id)
      const { peer: _p, ...rest } = router.query
      void router.replace({ pathname: '/chat', query: rest }, undefined, { shallow: true })
      return
    }

    if (!conversationsQuery.isSuccess) return

    openingPeerRef.current = peer
    void (async () => {
      try {
        const updated = await createConversation.mutateAsync(peer)
        setConversations(updated)
        const created = updated.find((c) => c.peer_uuid === peer)
        if (created) {
          await onSelectConversation(created.conversation_id)
        }
        const { peer: _p, ...rest } = router.query
        void router.replace({ pathname: '/chat', query: rest }, undefined, { shallow: true })
      } catch (e) {
        openingPeerRef.current = null
        setSnackSeverity('error')
        setSnackMessage(getErrorMessage(e, 'Could not open chat'))
        setSnackOpen(true)
      }
    })()
  }, [
    router.isReady,
    router.query.peer,
    isLogin,
    uuid,
    conversations,
    conversationsQuery.isSuccess,
    createConversation,
    onSelectConversation,
    router,
    setSnackMessage,
    setSnackOpen,
    setSnackSeverity,
  ])

  const onDeleteConversation = async (id: number) => {
    try {
      await deleteConversation.mutateAsync(id)
      setConversations((prev) => prev.filter((c) => c.conversation_id !== id))
      setMessagesByConversation((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      if (selectedId === id) {
        setSelectedId(null)
        setMobileView('list')
      }
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Something went wrong. Please try again.'))
      setSnackOpen(true)
      console.error(e)
    }
  }

  const { send: sendWs, status: wsStatus, retry: retryWs } = useChatSocket({
    enabled: isLogin,

    onAck: (payload) => {
      const conversationId = payload.conversation_id
      if (!conversationId) return
      setMessagesByConversation((prev) => {
        const list = prev[conversationId] ?? []
        return {
          ...prev,
          [conversationId]: list.map((m) =>
            m.client_message_id === payload.client_message_id
              ? {
                  ...m,
                  message_id: payload.message_id,
                  create_time: payload.create_time || m.create_time,
                  message_status: 'sent',
                }
              : m
          ),
        }
      })
      if (payload.create_time) {
        setConversations((prev) =>
          prev.map((c) =>
            c.conversation_id === conversationId
              ? { ...c, last_message_time: payload.create_time }
              : c
          )
        )
      }
    },

    onMessage: (payload) => {
      setMessagesByConversation((prev) => ({
        ...prev,
        [payload.conversation_id]: [
          ...(prev[payload.conversation_id] ?? []),
          {
            conversation_id: payload.conversation_id,
            message_id: payload.message_id,
            client_message_id: '',
            sender_uuid: payload.sender_uuid,
            content: payload.content,
            content_type: payload.content_type || 'text',
            create_time: payload.create_time,
            message_status: 'sent',
          },
        ],
      }))
      const preview =
        payload.content_type === 'image' ? '[Image]' : payload.content
      setConversations((prev) => {
        const next = prev.map((c) =>
          c.conversation_id === payload.conversation_id
            ? {
                ...c,
                last_message: preview,
                last_message_time: payload.create_time,
                unread_count:
                  selectedId === c.conversation_id ? c.unread_count : c.unread_count + 1,
              }
            : c
        )
        queryClient.setQueryData(chatKeys.conversations, next)
        return next
      })
      if (selectedId === payload.conversation_id) {
        setPeerTyping(false)
      }
    },

    onTyping: (payload) => {
      if (payload.conversation_id !== selectedId) return
      if (payload.sender_uuid === uuid) return
      setPeerTyping(true)
      if (peerTypingClearRef.current) clearTimeout(peerTypingClearRef.current)
      peerTypingClearRef.current = setTimeout(() => setPeerTyping(false), 3000)
    },

    onRead: (payload) => {
      if (payload.reader_uuid === uuid) return
      setMessagesByConversation((prev) => {
        const list = prev[payload.conversation_id] ?? []
        return {
          ...prev,
          [payload.conversation_id]: list.map((m) =>
            m.sender_uuid === uuid &&
            m.message_id > 0 &&
            m.message_id <= payload.last_read_message_id
              ? { ...m, message_status: 'read' }
              : m
          ),
        }
      })
    },

    onPresence: (payload) => {
      setConversations((prev) => {
        const next = prev.map((c) =>
          c.peer_uuid === payload.user_uuid ? { ...c, peer_online: payload.online } : c
        )
        queryClient.setQueryData(chatKeys.conversations, next)
        return next
      })
    },
  })

  useEffect(() => {
    lastReadMessageIdRef.current = null
  }, [selectedId])

  useEffect(() => {
    if (selectedId == null || !messages.length) return
    const lastIncoming = [...messages].reverse().find((m) => m.sender_uuid !== uuid && m.message_id)
    const lastAny = messages[messages.length - 1]
    const target = lastIncoming?.message_id || lastAny?.message_id
    if (!target) return
    if (lastReadMessageIdRef.current === target) return
    lastReadMessageIdRef.current = target
    sendWs({
      type: 'read',
      payload: { conversation_id: selectedId, last_read_message_id: target },
    })
  }, [selectedId, messages, uuid, sendWs])

  const markMessageStatus = (
    conversationId: number,
    clientMessageId: string,
    patch: Partial<ConversationMessage>
  ) => {
    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] ?? []).map((m) =>
        m.client_message_id === clientMessageId ? { ...m, ...patch } : m
      ),
    }))
  }

  const persistMessage = async (
    conversationId: number,
    content: string,
    clientMessageId: string,
    contentType: string = 'text'
  ) => {
    // Best-effort realtime path; HTTP below is the durable source of truth.
    sendWs({
      type: 'message',
      payload: {
        conversation_id: conversationId,
        client_message_id: clientMessageId,
        content,
        content_type: contentType,
      },
    })

    try {
      const result = await sendChatMessage.mutateAsync({
        conversation_id: conversationId,
        content,
        content_type: contentType,
        client_message_id: clientMessageId,
      })
      markMessageStatus(conversationId, clientMessageId, {
        message_id: result.message_id,
        create_time: result.create_time || Date.now(),
        content_type: result.content_type || contentType,
        message_status: 'sent',
      })
      setConversations((prev) => {
        const next = prev.map((c) =>
          c.conversation_id === conversationId
            ? {
                ...c,
                last_message: contentType === 'image' ? '[Image]' : content,
                last_message_time: result.create_time || Date.now(),
              }
            : c
        )
        queryClient.setQueryData(chatKeys.conversations, next)
        return next
      })
      void queryClient.invalidateQueries({ queryKey: chatKeys.messages(conversationId) })
    } catch (e) {
      markMessageStatus(conversationId, clientMessageId, { message_status: 'failed' })
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to send message'))
      setSnackOpen(true)
    }
  }

  const pushOptimistic = (
    conversationId: number,
    content: string,
    clientMessageId: string,
    contentType: string
  ) => {
    const optimisticMessage: ConversationMessage = {
      conversation_id: conversationId,
      message_id: 0,
      client_message_id: clientMessageId,
      sender_uuid: uuid,
      content,
      content_type: contentType,
      create_time: new Date().getTime(),
      message_status: 'sending',
    }

    setMessagesByConversation((prev) => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] ?? []), optimisticMessage],
    }))
    setConversations((prev) =>
      prev.map((c) =>
        c.conversation_id === conversationId
          ? {
              ...c,
              last_message: contentType === 'image' ? '[Image]' : content,
              last_message_time: optimisticMessage.create_time,
            }
          : c
      )
    )
    void persistMessage(conversationId, content, clientMessageId, contentType)
  }

  const onSend = () => {
    if (!draft.trim() || !selectedId) return
    const clientMessageId = crypto.randomUUID()
    pushOptimistic(selectedId, draft.trim(), clientMessageId, 'text')
    setDraft('')
  }

  const onSendImage = async (file: File) => {
    if (!selectedId || imageUploading) return
    setImageUploading(true)
    try {
      const urls = await uploadFiles([file])
      const url = urls[0]
      if (!url) throw new Error('Upload failed')
      const clientMessageId = crypto.randomUUID()
      pushOptimistic(selectedId, url, clientMessageId, 'image')
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to send image'))
      setSnackOpen(true)
    } finally {
      setImageUploading(false)
    }
  }

  const onRetryMessage = (message: ConversationMessage) => {
    const clientMessageId = message.client_message_id || crypto.randomUUID()
    setMessagesByConversation((prev) => ({
      ...prev,
      [message.conversation_id]: (prev[message.conversation_id] ?? []).map((m) =>
        m.client_message_id === message.client_message_id ||
        (!m.client_message_id && m.message_id === message.message_id)
          ? { ...m, client_message_id: clientMessageId, message_status: 'sending' }
          : m
      ),
    }))
    void persistMessage(
      message.conversation_id,
      message.content,
      clientMessageId,
      message.content_type || 'text'
    )
  }

  const handleDraftChange = (value: string) => {
    setDraft(value)
    if (!selectedId || !value.trim()) return
    if (typingTimerRef.current) return
    sendWs({ type: 'typing', payload: { conversation_id: selectedId } })
    typingTimerRef.current = setTimeout(() => {
      typingTimerRef.current = null
    }, 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  const onToggleFollow = async () => {
    if (!selected?.peer_uuid || toggleFollow.isPending) return
    const wasFollowing = isFlagOnline(selected.peer_following)
    try {
      await toggleFollow.mutateAsync(selected.peer_uuid)
      setConversations((prev) => {
        const next = prev.map((c) =>
          c.peer_uuid === selected.peer_uuid
            ? { ...c, peer_following: wasFollowing ? 'false' : 'true' }
            : c
        )
        queryClient.setQueryData(chatKeys.conversations, next)
        return next
      })
      void queryClient.invalidateQueries({ queryKey: chatKeys.followings })
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Follow action failed'))
      setSnackOpen(true)
    }
  }

  const onToggleBlock = async () => {
    if (!selected?.peer_uuid || toggleBlock.isPending) return
    try {
      await toggleBlock.mutateAsync(selected.peer_uuid)
      setSnackSeverity('success')
      setSnackMessage('User blocked')
      setSnackOpen(true)
      const id = selected.conversation_id
      setConversations((prev) => prev.filter((c) => c.conversation_id !== id))
      setSelectedId(null)
      setMobileView('list')
      void queryClient.invalidateQueries({ queryKey: chatKeys.conversations })
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Block action failed'))
      setSnackOpen(true)
    }
  }

  const unreadTotal = conversations.reduce((sum, c) => sum + (c.unread_count ?? 0), 0)
  const conversationCount = conversations.length
  const conversationsLoading =
    conversationsQuery.isLoading ||
    (conversationsQuery.isFetching && conversationsQuery.data == null)

  if (!isLogin) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
          <div className="relative flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                Messages
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Sign in to chat with anyone on DeShop
              </p>
            </div>
          </div>
        </div>

        <Card className="flex h-[75vh] items-center justify-center rounded-2xl border-border bg-card p-12">
          <div className="max-w-sm text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <Lock className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="mb-3 text-2xl font-semibold">Sign in to start chatting</h2>
            <p className="mb-8 text-muted-foreground">
              Message sellers about products, talk with buyers about orders, and keep every
              conversation in one place.
            </p>
            <Button size="lg" onClick={() => router.push('/login')}>
              Sign In
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const headerSubtitle = conversationsLoading
    ? 'Loading conversations…'
    : unreadTotal > 0
      ? `${unreadTotal} unread · ${conversationCount} conversation${conversationCount === 1 ? '' : 's'}`
      : conversationCount > 0
        ? `${conversationCount} conversation${conversationCount === 1 ? '' : 's'} · all caught up`
        : 'Search people or message a seller to start'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <MessageCircle className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Messages
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">{headerSubtitle}</p>
          </div>
        </div>
      </div>

      {wsStatus === 'reconnecting' || wsStatus === 'connecting' ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-xs text-amber-900 dark:text-amber-100">
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          Reconnecting realtime chat… messages still send over HTTP while we retry.
        </div>
      ) : null}
      {wsStatus === 'failed' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            Live chat disconnected. Refresh the page or retry — sending still works without the
            socket.
          </span>
          <Button type="button" size="sm" variant="outline" className="h-7 rounded-lg" onClick={retryWs}>
            Retry connection
          </Button>
        </div>
      ) : null}

      <Card className="h-[75vh] overflow-hidden rounded-2xl border-border bg-card p-0">
        <div className="grid h-full min-h-0 grid-cols-1 md:grid-cols-[320px_1fr]">
          <div
            className={`flex min-h-0 flex-col border-r border-border ${mobileView === 'list' ? 'flex' : 'hidden'} md:flex`}
          >
            <ConversationList
              conversations={conversations}
              followings={followings}
              selectedId={selectedId}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              newChatOpen={newChatOpen}
              onNewChatOpenChange={setNewChatOpen}
              onSelectConversation={(id) => void onSelectConversation(id)}
              onStartChatWithUser={(u) => void onStartChatWithUser(u)}
              onDeleteConversation={(id) => void onDeleteConversation(id)}
              loading={conversationsLoading}
            />
          </div>

          <div
            className={`h-full min-h-0 flex-col ${mobileView === 'thread' ? 'flex' : 'hidden'} md:flex`}
          >
            <ChatThread
              selected={selected}
              messages={messages}
              uuid={uuid}
              draft={draft}
              onDraftChange={handleDraftChange}
              onKeyDown={handleKeyDown}
              onSend={onSend}
              onSendImage={(file) => void onSendImage(file)}
              onRetryMessage={onRetryMessage}
              onBackToList={() => setMobileView('list')}
              onOpenProfile={(username) => void router.push(`/profile/${username}`)}
              onOpenNewChat={() => setNewChatOpen(true)}
              onToggleFollow={() => void onToggleFollow()}
              onToggleBlock={() => void onToggleBlock()}
              followPending={toggleFollow.isPending}
              blockPending={toggleBlock.isPending}
              imageUploading={imageUploading}
              peerTyping={peerTyping}
              scrollRef={scrollRef}
              loading={messagesQuery.isLoading || messagesQuery.isFetching}
            />
          </div>
        </div>
      </Card>
    </div>
  )
}

export default Chat
