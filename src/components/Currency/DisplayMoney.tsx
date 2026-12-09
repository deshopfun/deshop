import { cn } from '@/lib/utils'
import { currencySymbol, normalizeFiat, useFiatDisplay } from '@/hooks/useDisplayCurrency'

type Props = {
  amount: string | number | null | undefined
  fromCurrency?: string | null
  className?: string
  /** Show listing currency underneath when converted. */
  showOriginal?: boolean
  fractionDigits?: number
}

/** Renders an amount in the viewer's preferred fiat (converts from listing currency). */
const DisplayMoney = ({
  amount,
  fromCurrency,
  className,
  showOriginal = false,
  fractionDigits = 2,
}: Props) => {
  const { toCurrency, format, convert, ratesReady } = useFiatDisplay({
    fromCurrencies: [fromCurrency],
  })
  const from = normalizeFiat(fromCurrency || toCurrency)
  const converted = convert(amount, from)
  const same = from === toCurrency
  const label = format(amount, from, fractionDigits)

  return (
    <span className={cn('inline-flex flex-col items-start leading-tight', className)}>
      <span className="tabular-nums">{label}</span>
      {showOriginal && !same && ratesReady && converted != null ? (
        <span className="text-[10px] font-normal text-muted-foreground">
          listed {currencySymbol(from)}
          {String(amount ?? '0')}
        </span>
      ) : null}
    </span>
  )
}

export default DisplayMoney
