import type { AdvisorChatResult } from '@/hooks/queries/useAdvisor'

export type StoredAdvisorTurn = {
  role: 'user' | 'assistant'
  text: string
  data?: AdvisorChatResult
}

export type StoredAdvisorState = {
  sessionId?: number
  turns: StoredAdvisorTurn[]
  updatedAt: number
}

const PREFIX = 'deshop.advisor.v1.'

function storageKey(userKey: string) {
  return `${PREFIX}${userKey || 'anon'}`
}

export function loadAdvisorState(userKey: string): StoredAdvisorState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(storageKey(userKey))
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredAdvisorState
    if (!parsed || !Array.isArray(parsed.turns)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveAdvisorState(userKey: string, state: StoredAdvisorState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(
      storageKey(userKey),
      JSON.stringify({ ...state, updatedAt: Date.now() })
    )
  } catch {
    // ignore quota / private mode
  }
}

export function clearAdvisorState(userKey: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(storageKey(userKey))
  } catch {
    // ignore
  }
}
