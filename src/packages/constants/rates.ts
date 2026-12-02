/** Curated CoinGecko ids used by Manage → Rates. */
export type RateAsset = {
  id: string
  symbol: string
  name: string
}

export const RATE_ASSETS: RateAsset[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'tether', symbol: 'USDT', name: 'Tether' },
  { id: 'usd-coin', symbol: 'USDC', name: 'USD Coin' },
  { id: 'binancecoin', symbol: 'BNB', name: 'BNB' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
  { id: 'ripple', symbol: 'XRP', name: 'XRP' },
  { id: 'tron', symbol: 'TRX', name: 'TRON' },
  { id: 'the-open-network', symbol: 'TON', name: 'Toncoin' },
  { id: 'litecoin', symbol: 'LTC', name: 'Litecoin' },
  { id: 'bitcoin-cash', symbol: 'BCH', name: 'Bitcoin Cash' },
  { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche' },
  { id: 'polygon-ecosystem-token', symbol: 'POL', name: 'Polygon' },
  { id: 'dai', symbol: 'DAI', name: 'Dai' },
]

export const RATE_QUOTE_ASSETS = RATE_ASSETS

export const RATE_ASSET_IDS = RATE_QUOTE_ASSETS.map((a) => a.id).join(',')
