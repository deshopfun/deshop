import RemoteImage from '@/components/Image/RemoteImage'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { GetAbosolutePathByRelative } from '@/utils/image'
import type { OrderItemType, OrderType } from '@/utils/types'
import { SERVICE_FEE_LABEL } from '@/utils/pricing'
import { currencySymbol, normalizeFiat, useFiatDisplay } from '@/hooks/useDisplayCurrency'

type Props = {
  order: OrderType
}

export default function PaymentOrderSummary({ order }: Props) {
  const listing = normalizeFiat(order.currency)
  const money = useFiatDisplay({ fromCurrencies: [listing] })
  const converted = money.toCurrency !== listing

  return (
    <Card className="sticky top-20 rounded-2xl border-border bg-card shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Order summary</CardTitle>
        <p className="text-xs text-muted-foreground">Order #{order.order_id}</p>
        {converted ? (
          <p className="text-[11px] text-muted-foreground">
            Shown in {money.toCurrency}. Settlement currency is {listing}.
          </p>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarImage src={GetAbosolutePathByRelative(order.user_avatar_url, 'avatar')} />
            <AvatarFallback className="bg-sky-500/15 text-xs font-semibold text-sky-600">
              {order.username?.[0]?.toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{order.username}</p>
            <p className="text-xs text-muted-foreground">Seller</p>
          </div>
        </div>

        <Separator />

        {order.items?.length > 0 && (
          <div className="space-y-3">
            {order.items.map((item: OrderItemType, idx: number) => (
              <div key={item.product_id ?? idx} className="flex items-center gap-3">
                {item.image ? (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <RemoteImage
                      src={GetAbosolutePathByRelative(item.image)}
                      alt={item.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-12 w-12 shrink-0 rounded-lg bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.option && `${item.option} · `}Qty {item.quantity}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                  {money.format(item.price, listing)}
                </p>
              </div>
            ))}
          </div>
        )}

        <Separator />

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="tabular-nums text-foreground">
              {money.format(order.sub_total_price, listing)}
            </span>
          </div>
          {Number(order.total_tax) > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Tax</span>
              <span className="tabular-nums text-foreground">
                {money.format(order.total_tax, listing)}
              </span>
            </div>
          )}
          {Number(order.total_tip) > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>{SERVICE_FEE_LABEL}</span>
              <span className="tabular-nums text-foreground">
                {money.format(order.total_tip, listing)}
              </span>
            </div>
          )}
          {Number(order.total_discounts) > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount</span>
              <span className="tabular-nums">
                −{money.format(order.total_discounts, listing)}
              </span>
            </div>
          )}
        </div>

        <Separator />

        <div className="flex items-center justify-between gap-3">
          <span className="text-base font-semibold text-foreground">Total</span>
          <div className="text-right">
            <span className="text-lg font-bold tabular-nums text-sky-600">
              {money.format(order.total_price, listing)}
            </span>
            {converted ? (
              <p className="text-[11px] text-muted-foreground">
                {currencySymbol(listing)}
                {order.total_price} {listing}
              </p>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
