import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { BadgeCheck, Headphones } from 'lucide-react'

export type AccountType = 'user' | 'official' | 'support' | string | undefined | null

const META: Record<
  string,
  { label: string; className: string; Icon: typeof BadgeCheck }
> = {
  official: {
    label: 'Official',
    className:
      'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/10',
    Icon: BadgeCheck,
  },
  support: {
    label: 'Support',
    className:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10',
    Icon: Headphones,
  },
}

export function normalizeAccountType(type?: AccountType): string {
  const v = String(type || 'user').toLowerCase().trim()
  if (v === 'official' || v === 'support') return v
  return 'user'
}

export function isSpecialAccount(type?: AccountType): boolean {
  const v = normalizeAccountType(type)
  return v === 'official' || v === 'support'
}

type AccountBadgeProps = {
  type?: AccountType
  className?: string
  /** Hide label on very tight layouts */
  compact?: boolean
}

export function AccountBadge({ type, className, compact = false }: AccountBadgeProps) {
  const key = normalizeAccountType(type)
  const meta = META[key]
  if (!meta) return null
  const Icon = meta.Icon
  return (
    <Badge
      variant="outline"
      className={cn(
        'inline-flex h-5 items-center gap-0.5 px-1.5 text-[10px] font-semibold uppercase tracking-wide',
        meta.className,
        className
      )}
      title={meta.label}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {compact ? null : <span>{meta.label}</span>}
    </Badge>
  )
}
