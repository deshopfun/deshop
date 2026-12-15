import { Badge } from '@/components/ui/badge'
import { Rocket } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  boostWeight?: number
  boostKind?: string
  boostEndsAt?: number
  className?: string
  /** Show remaining time when ends_at is available */
  showCountdown?: boolean
}

function formatRemaining(endsAtMs: number): string | null {
  const ms = endsAtMs - Date.now()
  if (ms <= 0) return null
  const hours = Math.ceil(ms / (60 * 60 * 1000))
  if (hours < 24) return `${hours}h left`
  const days = Math.ceil(hours / 24)
  return `${days}d left`
}

/** Shared Boosted / Aisle boost chip for listing cards. */
export default function ProductBoostBadge({
  boostWeight,
  boostKind,
  boostEndsAt,
  className,
  showCountdown = false,
}: Props) {
  if (!boostWeight || boostWeight <= 0) return null
  const aisle = boostKind === 'aisle'
  const home = boostKind === 'home'
  const label = home ? 'Home pin' : aisle ? 'Aisle boost' : 'Boosted'
  const remain =
    showCountdown && boostEndsAt ? formatRemaining(boostEndsAt) : null

  return (
    <Badge
      className={cn(
        'absolute left-2 top-2 gap-1 border-0 text-[10px] font-semibold text-white',
        home
          ? 'bg-emerald-600/95 hover:bg-emerald-600'
          : aisle
            ? 'bg-violet-600/95 hover:bg-violet-600'
            : 'bg-sky-500/95 hover:bg-sky-500',
        className
      )}
    >
      <Rocket className="h-3 w-3" />
      {label}
      {remain ? <span className="opacity-90">· {remain}</span> : null}
    </Badge>
  )
}
