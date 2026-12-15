import type { ComponentType } from 'react'
import { CHAINIDS } from '@/packages/constants'

export interface RouteType {
  path: string
  name: string
  title: string
  description?: string
  Component: ComponentType
  enableSidebar: boolean
  enableHomeHeader: boolean
  enableHomeFooter: boolean
  needLogin: boolean
  /** Private / transactional pages should not be indexed. */
  noIndex?: boolean
}

export interface SearchType {
  profiles: ProfileType[]
  products: ProductType[]
  total_product: number
  total_profile: number
}

export interface ProfileStatsType {
  order_count: number
  paid_order_count: number
  completed_order_count: number
  refunded_order_count?: number
  fulfillment_rate?: string
  refund_rate?: string
  units_sold: number
  trading_volume: string
  completed_volume: string
  currency: string
  rating_count: number
  rating_average: string
  product_count: number
}

export interface StoreCollectionType {
  id: number
  title: string
  slug: string
  description?: string
  product_ids?: number[]
  position?: number
}

export interface UserType {
  profile: ProfileType
  products: ProductType[]
  collections?: StoreCollectionType[]
  followers: ProfileType[]
  followings: ProfileType[]
  wallets: WalletType[]
  stats?: ProfileStatsType
}

export type AccountType = 'user' | 'official' | 'support' | string

export interface ProfileType {
  uuid: string
  avatar_url: string
  bio: string
  username: string
  account_type?: AccountType
  email: string
  invitation_code: string
  currency: string
  x: string
  github: string
  telegram: string
  discord: string
  youtube: string
  linkedin: string
  website: string
  create_time: number
  has_authenticator?: boolean
}

export interface ProductType {
  product_id: number
  user_uuid: string
  user_email: string
  username: string
  user_account_type?: AccountType
  user_avatar_url: string
  title: string
  slug: string
  body_html: string
  render_body_html: string
  product_type: string
  tags: string
  vendor: string
  website: string
  video: string
  is_promote: string
  plan_image: string
  plan_image_caption: string
  plan_image_website: string
  delivery_mode?: string
  delivery_type?: string
  delivery_config?: string
  currency: string
  product_status: string
  collect_status: string
  create_time: number
  update_time: number
  images: ProductImageType[]
  highlights: ProductHighlightType[]
  specs: ProductSpecType[]
  faqs: ProductFaqType[]
  options: ProductOptionType[]
  variants: ProductVariantType[]
  ratings: RatingType[]
  rating_average?: string
  rating_count?: number
  rating_histogram?: number[]
  story: ProductStoryType
  boost_weight?: number
  boost_ends_at?: number
  boost_kind?: string
  profile_pinned?: boolean
}

export interface ProductStoryStatsType {
  is_promote: string
  order_count: number
  paid_order_count: number
  units_sold: number
  trading_volume: string
  currency: string
  rating_count: number
  rating_average: string
  collect_count: number
  starting_price: string
  review_count: number
}

export interface ProductStoryCompareType {
  featured_count: number
  featured_avg_orders: string
  featured_avg_rating: string
  featured_avg_price: string
  featured_avg_collects: string
}

export interface ProductStoryPeerType {
  product_id: number
  title: string
  slug: string
  image: string
  starting_price: string
  currency: string
  order_count: number
  rating_average: string
  rating_count: number
  is_promote: string
}

export interface ProductStoryType {
  user_uuid: string
  user_email: string
  username: string
  user_account_type?: AccountType
  user_bio: string
  user_avatar_url: string
  currency: string
  product_id: number
  product_title: string
  product_slug: string
  product_tags: string
  product_type?: string
  product_vendor?: string
  product_website?: string
  product_body_html?: string
  product_plan_image?: string
  product_plan_image_caption?: string
  product_plan_image_website?: string
  title: string
  sub_title: string
  body_html: string
  render_body_html: string
  slug: string
  cover_image: string
  cover_image_caption: string
  story_status: string
  create_time: number
  update_time: number
  boost_weight?: number
  boost_ends_at?: number
  boost_kind?: string
  variants: ProductVariantType[]
  images?: ProductImageType[]
  highlights?: ProductHighlightType[]
  faqs?: ProductFaqType[]
  specs?: ProductSpecType[]
  stats?: ProductStoryStatsType
  featured_compare?: ProductStoryCompareType
  featured_peers?: ProductStoryPeerType[]
}

export interface ProductImageType {
  src: string
  width: number
  height: number
}

export interface ProductHighlightType {
  title: string
  description: string
}

export interface ProductSpecType {
  label: string
  value: string
}

export interface ProductFaqType {
  question: string
  answer: string
}

export interface ProductOptionType {
  name: string
  value: string
}

export interface ProductVariantType {
  title: string
  barcode: string
  compare_at_price: string
  sale_ends_at?: number
  image: string
  inventory_policy: string
  inventory_quantity: number
  position: number
  price: string
  option: string
  discounts: string
  taxable: string
  tax: string
  tip: string
  is_virtual: string
  sku: string
  weight: string
  weight_unit: string
}

export interface ProductItemType {
  product_id: number
  option: string
  quantity: number
}

export interface CartSkuInfo {
  product_id: number
  option: string
  user_uuid: string
  username: string
  user_avatar_url: string
  currency: string
  slug: string
  title: string
  image: string
  price: string
  compare_at_price?: string
  discounts: string
  taxable: string
  tax: string
  tip: string
  weight: string
  weight_unit: string
  is_virtual: string
  inventory_quantity: number
  inventory_policy?: string
  product_status: string
}

export interface OrderEventType {
  event_type: string
  actor_role: 'buyer' | 'seller' | 'system' | string
  message: string
  meta: string
  create_time: number
}

export interface OrderType {
  order_id: number
  customer_uuid: string
  customer_email: string
  customer_username: string
  customer_avatar_url: string
  user_uuid: string
  user_email: string
  username: string
  user_avatar_url: string
  order_status_url: string
  total_discounts: string
  sub_total_price: string
  total_price: string
  total_tax: string
  total_tip: string
  currency: string
  cancel_reason: string
  cancel_reason_type: string
  confirmed: string
  confirmed_number: string
  payment_confirmed: string
  payment_confirmed_number: string
  shipping_confirmed: string
  shipping_confirmed_number: string
  financial_status: string
  process_time: number
  create_time: number
  update_time: number
  /** create_time + payment window (ms). Pending orders void after this. */
  payment_expire_time?: number
  /** Configured payment window length in ms (matches server OrderPaymentTimeout). */
  payment_timeout_ms?: number
  /** Buyer submitted a refund request (non-custodial notice). */
  refund_requested?: string
  delivered_at?: number
  delivery_type?: string
  delivery_note?: string
  delivery_url?: string
  delivery_codes?: string[]
  delivery_file?: {
    file_id: number
    file_name: string
    file_size: number
    download_count: number
    max_downloads: number
  }
  buyer_received_at?: number
  refund_status?: '' | 'requested' | 'refunded' | 'declined' | 'partial'
  refund_amount?: string
  refund_reason_type?: string
  refund_tx_hash?: string
  refund_note?: string
  refund_requested_at?: number
  refund_resolved_at?: number
  events?: OrderEventType[]
  items: OrderItemType[]
  ratings: RatingType[]
  wallets: WalletType[]
  transactions: TransactionType[]
  detect_transaction: string
  paid_crypto_amount?: string
  remaining_crypto_amount?: string
  /** Seller has an enabled Lightning backend (BTC_LN). */
  lightning_enabled?: string
}

export interface OrderItemType {
  product_id: number
  slug: string
  option: string
  quantity: number
  price: string
  title: string
  image: string
}

export interface WalletAddressType {
  address_id: number
  address: string
  label: string
  is_default: string
}

export interface WalletType {
  chain_id: number
  chain_name: string
  address: string
  disable_coin: string
  addresses?: WalletAddressType[]
}

export interface WalletBalanceRowType {
  chain_id: number
  chain_name: string
  address_id: number
  address: string
  label: string
  coin: string
  amount: string
  fiat_balance: string
  price: string
  error?: string
}

export interface WalletBalancesType {
  currency: string
  currency_symbol: string
  total_fiat: string
  rows: WalletBalanceRowType[]
  partial_errors: number
}

export interface TransactionType {
  select: string
  transaction_id: number
  amount: string
  currency: string
  gateway: string
  message: string
  source_name: string
  transaction_status: string
  transaction_model: string
  blockchain: BlockchainType
}

export interface BlockchainType {
  rate: string
  chain_id: number
  hash: string
  address: string
  from_address: string
  to_address: string
  token: string
  crypto_amount: string
  block_timestamp: number
  confirmations?: number
  required_confirmations?: number
  /** BOLT11 invoice for BTC_LN pending payments. */
  payment_request?: string
  payment_hash?: string
  expire_time?: number
}

export interface WalletLightningType {
  kind: string
  server: string
  enabled: string
  has_macaroon: string
  has_cert: string
  has_access_token: string
  has_rune?: string
  wallet_id_hint?: string
  configured: string
}

export interface BlockchainOrderType {
  chain_id: number
  latest_block: string
  cache_block: string
  sweep_block: string
  orders: OrderType[]
}

export interface WalletConnectType {
  chainIds: CHAINIDS
  address: string
  contractAddress?: string
  decimals?: number
  value: string
  buttonSize?: 'small' | 'medium' | 'large'
  buttonVariant?: 'text' | 'outlined' | 'contained'
  fullWidth?: boolean
  color?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning'
  /** Fired after wallet broadcast succeeds; used to auto-submit TxID. */
  onTxHash?: (hash: string) => void
}

export interface StatType {
  product_number: number
  order_number: number
  trading_volume: number
  currency: string
  transaction_number: number
  variant_number: number
}

export interface CollectType {
  bind_id: number
  slug: string
  collect_type: string
  title: string
  description: string
  image_srcs: string[]
}

export interface BrowseHistoryType {
  product_id: number
  slug: string
  title: string
  description: string
  image_srcs: string[]
  view_count: number
  viewed_at: number
}

export interface RatingType {
  username: string
  rating_id: number
  product_option: string
  number: number
  image: string
  body: string
  create_time: number
}

export interface PostRatingType {
  product_id: number
  option: string
  quantity: number
  price: string
  title: string
  image: string
  rating_number?: number
  rating_image?: string
  rating_body?: string
}

export interface NotificationType {
  notification_id: number
  title: string
  description: string
  content: string
  url: string
  notification_type: string
  is_read: string
  create_time: number
}

export type ReplyType = Record<string, never>

export interface TabPanelType {
  children?: React.ReactNode
  index: number
  value: number
}

export interface Chat {
  chat_id: number
  title: string
  description: string
}

export interface Conversation {
  conversation_id: number
  peer_uuid: string
  peer_username: string
  peer_account_type?: AccountType
  peer_avatar_url: string
  peer_online: string
  peer_following?: string
  last_message: string
  last_message_time: number
  unread_count: number
}

export interface ConversationMessage {
  conversation_id: number
  message_id: number
  client_message_id: string
  sender_uuid: string
  content: string
  content_type?: string
  create_time: number
  message_status: string
  // message_status: 'sending' | 'sent' | 'read' | 'unread' | 'delete' | 'failed'
}
