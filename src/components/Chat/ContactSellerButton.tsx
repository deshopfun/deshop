import { Button } from '@/components/ui/button'
import { MessageCircle } from 'lucide-react'
import { useRouter } from 'next/router'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { openChatWithPeer } from '@/utils/chatNavigate'
import { cn } from '@/lib/utils'

type Props = {
  peerUuid?: string
  label?: string
  className?: string
  variant?: 'default' | 'outline' | 'ghost' | 'secondary'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  disabled?: boolean
}

export default function ContactSellerButton({
  peerUuid,
  label = 'Message',
  className,
  variant = 'outline',
  size = 'sm',
  disabled,
}: Props) {
  const router = useRouter()
  const { uuid, isLogin } = useUserPresistStore(
    useShallow((s) => ({ uuid: s.uuid, isLogin: s.isLogin }))
  )

  if (!peerUuid || peerUuid === uuid) return null

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={cn('gap-1.5 rounded-xl', className)}
      disabled={disabled}
      onClick={() => openChatWithPeer(router, peerUuid, { isLogin })}
    >
      <MessageCircle className="h-4 w-4" />
      {label}
    </Button>
  )
}
