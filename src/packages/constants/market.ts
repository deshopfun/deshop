// Product taxonomy lives in categories.ts (multi-level virtual-goods shelves + Guides).
export {
  PRODUCT_TYPE,
  PRODUCT_TYPE_LEAVES,
  PRODUCT_CATEGORY_TREE,
  LEGACY_PRODUCT_TYPE_MAP,
  normalizeProductType,
  findCategoryByProductType,
  findCategoryById,
  productTypesForCategoryId,
  getCategoryInfo,
  buildExploreCategoryHref,
  resolveExploreFromQuery,
  DEFAULT_EXPLORE_CATEGORY_ID,
  DEFAULT_PRODUCT_TYPE,
  HOME_CATEGORY_STRIP_IDS,
} from './categories'
export type { CategoryNode, CategoryKind } from './categories'

export const COLLECT_TYPE = {
  PRODUCT: 'product',
  LIVE: 'live',
  CHAT: 'chat',
}

export const REPORT_TYPE = {
  PRODUCT: 'product',
  LIVE: 'live',
  CHAT: 'chat',
}

export const SHIPPING_TYPE = {
  DELIVERY: 'delivery',
  PICKUP: 'pickup',
}

export const WEIGHT_UNIT_TYPE = {
  G: 'g',
  KG: 'kg',
  OZ: 'oz',
  LB: 'lb',
  MG: 'mg',
  T: 't',
  CT: 'ct',
  GR: 'gr',
  ST: 'st',
  TROY: 'troy_oz',
  SHORT: 'short_ton',
  LONG: 'long_ton',
  DAN: 'dan',
  JIN: 'jin',
  LIANG: 'liang',
}

export interface TAB_DATA {
  id: number
  title: string
  tabId: string
  /** Short blurb for manage shell / future section intros */
  description?: string
}

export const PROFILE_TAB_DATAS: TAB_DATA[] = [
  {
    id: 0,
    title: 'Products',
    tabId: 'products',
  },
  {
    id: 1,
    title: 'Replies',
    tabId: 'replies',
  },
  {
    id: 2,
    title: 'Followers',
    tabId: 'followers',
  },
  {
    id: 3,
    title: 'Following',
    tabId: 'following',
  },
]

export const PRODUCT_TAB_DATAS: TAB_DATA[] = [
  {
    id: 0,
    title: 'Product',
    tabId: 'product',
  },
  {
    id: 1,
    title: 'Variant',
    tabId: 'variant',
  },
  {
    id: 2,
    title: 'Story',
    tabId: 'story',
  },
  {
    id: 3,
    title: 'Updates',
    tabId: 'updates',
  },
  {
    id: 4,
    title: 'Rating',
    tabId: 'rating',
  },
]

export const MANAGE_TAB_DATAS: TAB_DATA[] = [
  {
    id: 0,
    title: 'Products',
    tabId: 'products',
    description: 'Listings, drafts, and inventory',
  },
  {
    id: 1,
    title: 'Orders',
    tabId: 'orders',
    description: 'Buying and selling workflows',
  },
  {
    id: 2,
    title: 'Transactions',
    tabId: 'transactions',
    description: 'On-chain payment records',
  },
  {
    id: 3,
    title: 'Wallets',
    tabId: 'wallets',
    description: 'Receiving addresses and coins',
  },
  {
    id: 4,
    title: 'Notifications',
    tabId: 'notifications',
    description: 'Alerts and activity',
  },
  {
    id: 5,
    title: 'Rates',
    tabId: 'rates',
    description: 'Fiat and crypto exchange rates',
  },
  {
    id: 6,
    title: 'Settings',
    tabId: 'settings',
    description: 'Profile and preferences',
  },
]

export const FILE_TYPE = {
  Image: 'Image',
  Document: 'Document',
  Audio: 'Audio',
  Video: 'Video',
  Compressed: 'Compressed',
  Dev: 'Dev',
  Other: 'Other',
}

export const SORT_BY_TYPE = {
  MOST_RELEVABT: 'Most relevant',
  NEWEST: 'Newest',
  OLDEST: 'Oldest',
  RATING_LOW_HIGH: 'Rating: Low -> High',
  RATING_HIGH_LOW: 'Rating: High -> Low',
}

export const RATING_TYPE = {
  5: '5',
  4: '4',
  3: '3',
  2: '2',
  1: '1',
  0: 'RESET',
}

// 'sending' | 'sent' | 'read' | 'unread' | 'delete' | 'failed'
export const CHAT_MESSAGE_STATUS = {
  SENDING: 'sending',
  SENT: 'sent',
  READ: 'read',
  UNREAD: 'unread',
  DELETE: 'delete',
  FAILED: 'failed',
}

export const FINANCIAL_STATUS = {
  PAID: 'paid',
  PENDING: 'pending',
  AUTHORIZED: 'authorized',
  PARTIALLY_PAID: 'partially_paid',
  PARTIALLY_REFUNDED: 'partially_refunded',
  REFUNDED: 'refunded',
  VOIDED: 'voided',
}

export const CANCEL_REASON_TYPE = {
  MERCHANT: 'merchant',
  CUSTOMER: 'customer',
  FRAUD: 'fraud',
  INVENTORY: 'inventory',
  PAYMENT_TIMEOUT: 'payment_timeout',
  OTHER: 'other',
}

/** Matches deshopserver `constant.OrderPaymentTimeout` (1 hour). */
export const ORDER_PAYMENT_TIMEOUT_MS = 60 * 60 * 1000
