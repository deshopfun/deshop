import { useEffect, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import { CURRENCYS } from '@/packages/constants/currency'
import { useUserPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { useUpdateUserCurrency, useUserSetting } from '@/hooks/queries/useUserSetting'
import Decimal from 'decimal.js'

const FIAT_NAMES = new Set(CURRENCYS.map((c) => c.name))

export function normalizeFiat(raw?: string | null): string {
  const code = String(raw || 'USD').trim().toUpperCase() || 'USD'
  return FIAT_NAMES.has(code) ? code : 'USD'
}

export function currencySymbol(code?: string | null): string {
  const name = normalizeFiat(code)
  return CURRENCYS.find((c) => c.name === name)?.code ?? name
}

async function fetchTetherFiatPrice(currency: string): Promise<number> {
  const vs = normalizeFiat(currency).toLowerCase()
  const response = (await axios.get(Http.crypto_price, {
    params: { format: 'gecko', currency: vs, ids: 'tether' },
  })) as ApiResponse<Record<string, any>>
  if (!response.result || !response.data) return 0
  const n = Number(response.data?.tether?.[vs])
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** Account/local fiat preference + helpers to convert listing prices for display. */
export function useDisplayCurrency() {
  const { isLogin, displayCurrency, setDisplayCurrency } = useUserPresistStore(
    useShallow((s) => ({
      isLogin: s.isLogin,
      displayCurrency: s.displayCurrency,
      setDisplayCurrency: s.setDisplayCurrency,
    }))
  )
  const settingQuery = useUserSetting(isLogin)
  const updateCurrency = useUpdateUserCurrency()

  // Keep local preference in sync with server when logged in.
  useEffect(() => {
    if (!isLogin || !settingQuery.data?.currency) return
    const server = normalizeFiat(settingQuery.data.currency)
    if (server !== normalizeFiat(displayCurrency)) {
      setDisplayCurrency(server)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogin, settingQuery.data?.currency])

  const currency = normalizeFiat(displayCurrency)

  const setCurrency = async (next: string) => {
    const code = normalizeFiat(next)
    setDisplayCurrency(code)
    if (isLogin) {
      await updateCurrency.mutateAsync(code)
    }
  }

  return {
    currency,
    symbol: currencySymbol(currency),
    setCurrency,
    isSaving: updateCurrency.isPending,
    isLogin,
  }
}

type ConvertOpts = {
  /** Listing / source currencies that may appear on the current screen. */
  fromCurrencies?: Array<string | null | undefined>
}

/** Convert amounts from listing fiat → preferred display fiat via USDT bridge. */
export function useFiatDisplay(opts: ConvertOpts = {}) {
  const { currency: toCurrency, symbol: toSymbol } = useDisplayCurrency()
  const fromKey = (opts.fromCurrencies || [])
    .map((c) => normalizeFiat(c))
    .sort()
    .join('|')
  const fromList = useMemo(() => {
    const set = new Set<string>([toCurrency, 'USD'])
    for (const part of fromKey.split('|')) {
      if (part) set.add(part)
    }
    return Array.from(set)
  }, [fromKey, toCurrency])

  const rateQueries = useQueries({
    queries: fromList.map((fiat) => ({
      queryKey: ['tether-fiat', fiat.toLowerCase()],
      queryFn: () => fetchTetherFiatPrice(fiat),
      staleTime: 60_000,
      refetchInterval: 60_000,
    })),
  })

  const rates = useMemo(() => {
    const map: Record<string, number> = {}
    fromList.forEach((fiat, i) => {
      const n = rateQueries[i]?.data
      if (typeof n === 'number' && n > 0) map[fiat] = n
    })
    return map
  }, [fromList, rateQueries])

  const ratesReady = fromList.every((fiat) => typeof rates[fiat] === 'number' && rates[fiat]! > 0)

  const convert = (amount: string | number | null | undefined, fromCurrency?: string | null) => {
    const from = normalizeFiat(fromCurrency || toCurrency)
    let value: Decimal
    try {
      value = new Decimal(amount ?? 0)
    } catch {
      value = new Decimal(0)
    }
    if (!value.isFinite()) value = new Decimal(0)
    if (from === toCurrency) return value

    const fromRate = rates[from]
    const toRate = rates[toCurrency]
    if (!fromRate || !toRate) return null
    // amount_from * (USDT_in_to / USDT_in_from)
    return value.mul(toRate).div(fromRate)
  }

  const format = (
    amount: string | number | null | undefined,
    fromCurrency?: string | null,
    fractionDigits = 2
  ) => {
    const from = normalizeFiat(fromCurrency || toCurrency)
    const converted = convert(amount, from)
    if (converted == null) {
      // Rates not ready — show original listing currency.
      return `${currencySymbol(from)}${String(amount ?? '0')}`
    }
    const digits = converted.abs().gte(1) ? fractionDigits : Math.max(fractionDigits, 4)
    const text = converted.toFixed(digits, Decimal.ROUND_HALF_UP).replace(/\.?0+$/, '') || '0'
    return `${toSymbol}${text}`
  }

  return {
    toCurrency,
    toSymbol,
    rates,
    ratesReady,
    convert,
    format,
  }
}
