import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react'
import type { BLOCKCHAIN } from '@/packages/constants'
import { cn } from '@/lib/utils'

type Props = {
  blockchains: BLOCKCHAIN[]
  unmonitoredBlockchains?: BLOCKCHAIN[]
  monitoringMessage?: string
  expandedChain: string | null
  onToggleChain: (name: string | null) => void
  onSelectCoin: (chainId: number, coin: string) => void
}

export default function PaymentMethodPicker({
  blockchains,
  unmonitoredBlockchains = [],
  monitoringMessage,
  expandedChain,
  onToggleChain,
  onSelectCoin,
}: Props) {
  if (!blockchains.length) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-medium text-foreground">No payment methods available</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {unmonitoredBlockchains.length > 0
              ? 'Blockchain payment monitoring is not enabled for the seller’s available chains, so checkout cannot start.'
              : 'The seller has not enabled any crypto checkout options for this order.'}
          </p>
        </div>
        {unmonitoredBlockchains.length > 0 && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Payment monitoring unavailable</AlertTitle>
            <AlertDescription>
              {monitoringMessage ||
                'Block scanning is not enabled for these networks. Incoming payments cannot be detected until monitoring is turned on.'}
              <span className="mt-2 block text-xs">
                Unavailable: {unmonitoredBlockchains.map((c) => c.name).join(', ')}
              </span>
            </AlertDescription>
          </Alert>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {blockchains.map((chain) => {
        const isExpanded = expandedChain === chain.name
        return (
          <Card
            key={chain.name}
            className={cn(
              'overflow-hidden rounded-2xl border-border transition-colors',
              isExpanded && 'border-sky-500/40'
            )}
          >
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors hover:bg-muted/50 sm:p-5"
              aria-expanded={isExpanded}
              onClick={() => onToggleChain(isExpanded ? null : chain.name)}
            >
              <div className="min-w-0 pr-3">
                <p className="text-base font-semibold text-foreground">{chain.name}</p>
                {chain.desc ? (
                  <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">{chain.desc}</p>
                ) : null}
              </div>
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
              )}
            </button>

            {isExpanded && (
              <div className="grid grid-cols-1 gap-2 border-t border-border bg-muted/20 p-3 sm:grid-cols-2 sm:p-4">
                {chain.coins.map((coin) => (
                  <Button
                    key={coin.name}
                    variant="outline"
                    className="h-auto justify-start gap-3 rounded-xl border-border bg-card px-3 py-3 hover:border-sky-500/40 hover:bg-sky-500/5"
                    onClick={() => onSelectCoin(coin.chainId, coin.name)}
                  >
                    <Image
                      src={coin.icon}
                      alt={coin.name}
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-full"
                    />
                    <div className="min-w-0 text-left">
                      <p className="font-semibold text-foreground">{coin.name}</p>
                      <p className="text-xs text-muted-foreground">Pay on {chain.name}</p>
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </Card>
        )
      })}

      {unmonitoredBlockchains.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Some chains are not monitored</AlertTitle>
          <AlertDescription>
            {monitoringMessage ||
              'These networks are not currently scanned for payments, so they cannot be used for checkout.'}
            <span className="mt-2 block text-xs">
              Unavailable: {unmonitoredBlockchains.map((c) => c.name).join(', ')}
            </span>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
