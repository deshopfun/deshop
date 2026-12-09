import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CURRENCYS } from '@/packages/constants/currency'
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
  triggerClassName?: string
  /** Compact trigger for header. */
  compact?: boolean
}

const CurrencySwitcher = ({ className, triggerClassName, compact = false }: Props) => {
  const { currency, setCurrency, isSaving } = useDisplayCurrency()

  return (
    <div className={cn(className)}>
      <Select
        value={currency}
        disabled={isSaving}
        onValueChange={(v) => {
          void setCurrency(v).catch(() => {
            // local preference already applied; server sync may fail when logged out path skipped
          })
        }}
      >
        <SelectTrigger
          aria-label="Display currency"
          className={cn(
            compact
              ? 'h-10 w-[5.5rem] rounded-xl border-border bg-background px-2.5 text-xs font-semibold'
              : 'h-10 w-full',
            triggerClassName
          )}
        >
          <SelectValue placeholder="USD" />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {CURRENCYS.map((item) => (
            <SelectItem key={item.name} value={item.name}>
              <div className="flex items-center gap-2">
                <span className="w-8 font-mono text-xs text-muted-foreground">{item.code}</span>
                <span>{item.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default CurrencySwitcher
