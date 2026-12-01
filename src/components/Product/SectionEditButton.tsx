import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useOwnerEdit, type OwnerEditTarget } from './OwnerEditContext'

type Props = {
  target: OwnerEditTarget
  label?: string
  className?: string
  /** Quieter chip for dense headers. */
  compact?: boolean
}

/** Owner-only control that opens the product editor focused on a section. */
export default function SectionEditButton({
  target,
  label = 'Edit',
  className,
  compact = false,
}: Props) {
  const { isOwner, openEdit } = useOwnerEdit()
  if (!isOwner) return null

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn(
        'gap-1.5 rounded-lg border-sky-500/30 bg-sky-500/5 text-sky-700 hover:bg-sky-500/10 hover:text-sky-800',
        compact ? 'h-7 px-2 text-[11px]' : 'h-8 px-2.5 text-xs',
        className
      )}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        openEdit(target)
      }}
    >
      <Pencil className={cn(compact ? 'h-3 w-3' : 'h-3.5 w-3.5')} />
      {label}
    </Button>
  )
}
