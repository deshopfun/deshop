import type { NextRouter } from 'next/router'
import { goProtected } from '@/utils/authRoute'

/** Open /chat focused on a peer (creates or selects conversation). */
export function openChatWithPeer(
  router: NextRouter,
  peerUuid: string,
  opts?: { isLogin?: boolean }
) {
  const uuid = peerUuid?.trim()
  if (!uuid) return
  const href = `/chat?peer=${encodeURIComponent(uuid)}`
  if (opts?.isLogin === false) {
    goProtected(router, href)
    return
  }
  void router.push(href)
}

export function isFlagOnline(value?: string | boolean | null): boolean {
  if (typeof value === 'boolean') return value
  return String(value ?? '').trim().toLowerCase() === 'true'
}
