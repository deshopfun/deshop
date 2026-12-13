/**
 * Deshop marketplace taxonomy (virtual goods + Guides).
 * - L1 = aisle (multi-level menu)
 * - L2 = stored `product.product_type` (leaf)
 * - Guides = open-source / project promotion (Featured), not inventory SKUs
 */

export type CategoryKind = 'commerce' | 'guides'

export type CategoryNode = {
  /** Stable URL/query key, e.g. gift-cards */
  id: string
  label: string
  description: string
  examples: string[]
  kind: CategoryKind
  /** Public icon under /images/product/{icon}.svg (reuse existing assets) */
  icon: string
  /** Leaf only: value persisted as product_type */
  productType?: string
  children?: CategoryNode[]
}

export const PRODUCT_CATEGORY_TREE: CategoryNode[] = [
  {
    id: 'gift-cards',
    label: 'Gift Cards',
    description: 'Platform wallets and prepaid gift cards — highest-volume virtual SKUs.',
    examples: ['Steam', 'PSN', 'USDT cards', 'Apple', 'Amazon'],
    kind: 'commerce',
    icon: 'payments',
    children: [
      {
        id: 'pc-wallet-cards',
        label: 'PC Wallet Cards',
        description: 'Steam, Battle.net, EA, Epic and other PC store wallets.',
        examples: ['Steam', 'Battle.net', 'EA', 'Epic'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'PC Wallet Cards',
      },
      {
        id: 'console-wallet-cards',
        label: 'Console Wallet Cards',
        description: 'PlayStation, Xbox, Nintendo eShop prepaid credit.',
        examples: ['PSN', 'Xbox', 'Nintendo'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'Console Wallet Cards',
      },
      {
        id: 'mobile-store-cards',
        label: 'Mobile Store Cards',
        description: 'App Store and Google Play gift cards.',
        examples: ['Apple', 'Google Play', 'Roblox'],
        kind: 'commerce',
        icon: 'nft',
        productType: 'Mobile Store Cards',
      },
      {
        id: 'multi-game-wallets',
        label: 'Multi-game Wallets',
        description: 'Cross-title wallets such as Razer Gold.',
        examples: ['Razer Gold'],
        kind: 'commerce',
        icon: 'exchange',
        productType: 'Multi-game Wallets',
      },
      {
        id: 'retail-gift-cards',
        label: 'Retail Gift Cards',
        description: 'Amazon and other retail / marketplace prepaid cards.',
        examples: ['Amazon'],
        kind: 'commerce',
        icon: 'rwa',
        productType: 'Retail Gift Cards',
      },
      {
        id: 'crypto-prepaid-cards',
        label: 'Crypto Prepaid Cards',
        description:
          'USDT / crypto virtual and prepaid cards (U-cards) — balance top-up, activation, or card codes.',
        examples: ['USDT card', 'RedotPay', 'Bitrefill', 'VCC'],
        kind: 'commerce',
        icon: 'wallet',
        productType: 'Crypto Prepaid Cards',
      },
    ],
  },
  {
    id: 'game-top-up',
    label: 'Game Top-up',
    description: 'Direct game currency and in-app purchase top-ups.',
    examples: ['Genshin', 'Honor of Kings', 'Robux', 'VP'],
    kind: 'commerce',
    icon: 'gaming',
    children: [
      {
        id: 'mobile-game-top-up',
        label: 'Mobile Game Top-up',
        description: 'Mobile title crystals, vouchers, and official top-up.',
        examples: ['Genshin', 'Honor of Kings', 'PUBG Mobile'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'Mobile Game Top-up',
      },
      {
        id: 'pc-game-top-up',
        label: 'PC Game Top-up',
        description: 'PC / client game points and battle passes.',
        examples: ['Valorant VP', 'LoL RP', 'Fortnite'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'PC Game Top-up',
      },
    ],
  },
  {
    id: 'skins-items',
    label: 'Skins & Items',
    description: 'Tradable cosmetics, cases, and in-game items.',
    examples: ['CS2', 'Valorant skins', 'LoL skins'],
    kind: 'commerce',
    icon: 'nft',
    children: [
      {
        id: 'cs2-skins',
        label: 'CS2 Skins',
        description: 'Counter-Strike 2 skins, knives, gloves, and cases.',
        examples: ['Knives', 'Gloves', 'AWP', 'Cases'],
        kind: 'commerce',
        icon: 'nft',
        productType: 'CS2 Skins',
      },
      {
        id: 'fps-skins',
        label: 'FPS Skins',
        description: 'Other FPS cosmetics such as Valorant.',
        examples: ['Valorant'],
        kind: 'commerce',
        icon: 'nft',
        productType: 'FPS Skins',
      },
      {
        id: 'moba-skins',
        label: 'MOBA Skins',
        description: 'League of Legends and similar MOBA cosmetics.',
        examples: ['LoL', 'Dota 2'],
        kind: 'commerce',
        icon: 'nft',
        productType: 'MOBA Skins',
      },
      {
        id: 'other-game-items',
        label: 'Other Game Items',
        description: 'Sandbox and miscellaneous tradable items.',
        examples: ['Roblox', 'Minecraft', 'TF2'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'Other Game Items',
      },
    ],
  },
  {
    id: 'subscriptions',
    label: 'Subscriptions',
    description: 'Streaming, gaming pass, music, and software memberships.',
    examples: ['Netflix', 'Game Pass', 'Spotify', 'ChatGPT'],
    kind: 'commerce',
    icon: 'media',
    children: [
      {
        id: 'video-streaming',
        label: 'Video Streaming',
        description: 'Netflix, Disney+, YouTube Premium, regional video VIP.',
        examples: ['Netflix', 'Disney+', 'iQIYI', 'Bilibili'],
        kind: 'commerce',
        icon: 'media',
        productType: 'Video Streaming',
      },
      {
        id: 'music-subscriptions',
        label: 'Music Subscriptions',
        description: 'Spotify, Apple Music, and regional music VIP.',
        examples: ['Spotify', 'Apple Music', 'NetEase'],
        kind: 'commerce',
        icon: 'media',
        productType: 'Music Subscriptions',
      },
      {
        id: 'gaming-pass',
        label: 'Gaming Pass',
        description: 'Console and PC gaming memberships.',
        examples: ['PS Plus', 'Game Pass', 'Switch Online'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'Gaming Pass',
      },
      {
        id: 'software-ai-subs',
        label: 'Software & AI Subs',
        description: 'Office, Adobe, Canva, ChatGPT and similar seats.',
        examples: ['Microsoft 365', 'Adobe', 'ChatGPT Plus'],
        kind: 'commerce',
        icon: 'ai',
        productType: 'Software & AI Subs',
      },
    ],
  },
  {
    id: 'keys-licenses',
    label: 'Keys & Licenses',
    description: 'Game activation keys and software license codes.',
    examples: ['Steam keys', 'Windows', 'Office', 'VPN'],
    kind: 'commerce',
    icon: 'developer-tools',
    children: [
      {
        id: 'game-keys',
        label: 'Game Keys & DLC',
        description: 'PC game activation keys and DLC codes.',
        examples: ['Steam', 'Epic', 'DLC'],
        kind: 'commerce',
        icon: 'gaming',
        productType: 'Game Keys & DLC',
      },
      {
        id: 'software-licenses',
        label: 'Software Licenses',
        description: 'OS, Office, and productivity licenses.',
        examples: ['Windows', 'Office'],
        kind: 'commerce',
        icon: 'productivity',
        productType: 'Software Licenses',
      },
      {
        id: 'security-vpn',
        label: 'Security & VPN',
        description: 'Antivirus and VPN annual subscriptions sold as codes.',
        examples: ['NordVPN', 'Norton'],
        kind: 'commerce',
        icon: 'security',
        productType: 'Security & VPN',
      },
    ],
  },
  {
    id: 'accounts-boosting',
    label: 'Accounts & Boosting',
    description: 'Accounts, boosting, coaching, and party services.',
    examples: ['Rank boost', 'Starter accounts', 'Coaching'],
    kind: 'commerce',
    icon: 'social',
    children: [
      {
        id: 'game-accounts',
        label: 'Game Accounts',
        description: 'Finished or starter game accounts.',
        examples: ['Starter', 'Ranked'],
        kind: 'commerce',
        icon: 'identity',
        productType: 'Game Accounts',
      },
      {
        id: 'boosting',
        label: 'Boosting',
        description: 'Rank, achievement, and season boosting.',
        examples: ['Rank', 'Placement'],
        kind: 'commerce',
        icon: 'exchange',
        productType: 'Boosting',
      },
      {
        id: 'party-coaching',
        label: 'Party & Coaching',
        description: 'Duo queue, party play, and coaching sessions.',
        examples: ['Duo', 'Coach'],
        kind: 'commerce',
        icon: 'social',
        productType: 'Party & Coaching',
      },
    ],
  },
  {
    id: 'telecom-esim',
    label: 'Telecom & eSIM',
    description: 'Mobile credit, eSIM, and travel data packs.',
    examples: ['Phone credit', 'Airalo', 'Travel eSIM'],
    kind: 'commerce',
    icon: 'infrastructure',
    children: [
      {
        id: 'mobile-credit',
        label: 'Mobile Credit',
        description: 'Local and international phone bill / prepaid top-up.',
        examples: ['Prepaid', 'Postpaid'],
        kind: 'commerce',
        icon: 'infrastructure',
        productType: 'Mobile Credit',
      },
      {
        id: 'esim-data',
        label: 'eSIM & Travel Data',
        description: 'Travel eSIM and data packages.',
        examples: ['Airalo', 'Holafly'],
        kind: 'commerce',
        icon: 'data',
        productType: 'eSIM & Travel Data',
      },
    ],
  },
  {
    id: 'guides',
    label: 'Guides',
    description:
      'Featured selection guides for open-source and crypto tools — compare and visit official sites.',
    examples: ['Payments', 'Open Source', 'DevTools'],
    kind: 'guides',
    icon: 'open-source',
    children: [
      {
        id: 'payments',
        label: 'Payments',
        description: 'Crypto checkout and invoicing tool guides.',
        examples: ['BTCPay', 'Gateways', 'Lightning'],
        kind: 'guides',
        icon: 'payments',
        productType: 'Payments',
      },
      {
        id: 'open-source',
        label: 'Open Source',
        description: 'Open-source project guides and self-hosted stacks.',
        examples: ['Libraries', 'Self-hosted'],
        kind: 'guides',
        icon: 'open-source',
        productType: 'Open Source',
      },
      {
        id: 'developer-tools',
        label: 'Developer Tools',
        description: 'SDK and builder tool guides.',
        examples: ['SDKs', 'APIs'],
        kind: 'guides',
        icon: 'developer-tools',
        productType: 'Developer Tools',
      },
      {
        id: 'infrastructure',
        label: 'Infrastructure',
        description: 'Nodes, RPC, and infra tool guides.',
        examples: ['RPC', 'Storage'],
        kind: 'guides',
        icon: 'infrastructure',
        productType: 'Infrastructure',
      },
      {
        id: 'wallet-defi-guides',
        label: 'Wallet & DeFi Guides',
        description: 'Wallet and DeFi protocol selection guides.',
        examples: ['Wallets', 'Lending'],
        kind: 'guides',
        icon: 'wallet',
        productType: 'Wallet & DeFi Guides',
      },
      {
        id: 'other-guides',
        label: 'Other Guides',
        description: 'Other featured project and tool guides.',
        examples: ['AI tools', 'Security'],
        kind: 'guides',
        icon: 'other',
        productType: 'Other Guides',
      },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Everything that does not fit the shelves above.',
    examples: ['Misc.'],
    kind: 'commerce',
    icon: 'other',
    children: [
      {
        id: 'other-leaf',
        label: 'Other',
        description: 'Uncategorized virtual goods.',
        examples: ['Misc.'],
        kind: 'commerce',
        icon: 'other',
        productType: 'Other',
      },
    ],
  },
]

/** Flat leaf product_type values (what Create stores). */
export const PRODUCT_TYPE_LEAVES: string[] = PRODUCT_CATEGORY_TREE.flatMap(
  (l1) => l1.children?.map((c) => c.productType!).filter(Boolean) ?? []
)

/** Backward-compatible PRODUCT_TYPE map (key ≈ SCREAMING leaf id). */
export const PRODUCT_TYPE = {
  PC_WALLET_CARDS: 'PC Wallet Cards',
  CONSOLE_WALLET_CARDS: 'Console Wallet Cards',
  MOBILE_STORE_CARDS: 'Mobile Store Cards',
  MULTI_GAME_WALLETS: 'Multi-game Wallets',
  RETAIL_GIFT_CARDS: 'Retail Gift Cards',
  CRYPTO_PREPAID_CARDS: 'Crypto Prepaid Cards',
  MOBILE_GAME_TOP_UP: 'Mobile Game Top-up',
  PC_GAME_TOP_UP: 'PC Game Top-up',
  CS2_SKINS: 'CS2 Skins',
  FPS_SKINS: 'FPS Skins',
  MOBA_SKINS: 'MOBA Skins',
  OTHER_GAME_ITEMS: 'Other Game Items',
  VIDEO_STREAMING: 'Video Streaming',
  MUSIC_SUBSCRIPTIONS: 'Music Subscriptions',
  GAMING_PASS: 'Gaming Pass',
  SOFTWARE_AI_SUBS: 'Software & AI Subs',
  GAME_KEYS_DLC: 'Game Keys & DLC',
  SOFTWARE_LICENSES: 'Software Licenses',
  SECURITY_VPN: 'Security & VPN',
  GAME_ACCOUNTS: 'Game Accounts',
  BOOSTING: 'Boosting',
  PARTY_COACHING: 'Party & Coaching',
  MOBILE_CREDIT: 'Mobile Credit',
  ESIM_TRAVEL_DATA: 'eSIM & Travel Data',
  PAYMENTS: 'Payments',
  OPENSOURCE: 'Open Source',
  DEVTOOLS: 'Developer Tools',
  INFRASTRUCTURE: 'Infrastructure',
  WALLET_DEFI_GUIDES: 'Wallet & DeFi Guides',
  OTHER_GUIDES: 'Other Guides',
  OTHER: 'Other',
  // Legacy aliases kept so older imports compile during transition
  AI: 'Software & AI Subs',
  DEFI: 'Wallet & DeFi Guides',
  EXCHANGE: 'Other Guides',
  WALLET: 'Wallet & DeFi Guides',
  NFT: 'Other Game Items',
  RWA: 'Retail Gift Cards',
  GAMING: 'PC Game Top-up',
  SOCIAL: 'Party & Coaching',
  MEDIA: 'Video Streaming',
  EDUCATION: 'Other Guides',
  PRODUCTIVITY: 'Software Licenses',
  DAO: 'Other Guides',
  IDENTITY: 'Game Accounts',
  SECURITY: 'Security & VPN',
  DATA: 'eSIM & Travel Data',
} as const

/** Map legacy crypto-directory types → new leaf product_type. */
export const LEGACY_PRODUCT_TYPE_MAP: Record<string, string> = {
  'Open Source': 'Open Source',
  AI: 'Software & AI Subs',
  Infrastructure: 'Infrastructure',
  'Developer Tools': 'Developer Tools',
  DeFi: 'Wallet & DeFi Guides',
  'Trading & Exchange': 'Other Guides',
  Wallet: 'Wallet & DeFi Guides',
  Payments: 'Payments',
  NFT: 'Other Game Items',
  RWA: 'Retail Gift Cards',
  Gaming: 'PC Game Top-up',
  Social: 'Party & Coaching',
  Media: 'Video Streaming',
  Education: 'Other Guides',
  Productivity: 'Software Licenses',
  DAO: 'Other Guides',
  Identity: 'Game Accounts',
  'Security & Privacy': 'Security & VPN',
  'Data & Analytics': 'eSIM & Travel Data',
  Other: 'Other',
  'USDT Cards': 'Crypto Prepaid Cards',
  'USDT Card': 'Crypto Prepaid Cards',
  'U Card': 'Crypto Prepaid Cards',
  'U Cards': 'Crypto Prepaid Cards',
  'Crypto Cards': 'Crypto Prepaid Cards',
  'Virtual Crypto Card': 'Crypto Prepaid Cards',
}

export function normalizeProductType(raw: string): string {
  const t = (raw || '').trim()
  if (!t) return PRODUCT_TYPE.OTHER
  if (PRODUCT_TYPE_LEAVES.includes(t)) return t
  if (LEGACY_PRODUCT_TYPE_MAP[t]) return LEGACY_PRODUCT_TYPE_MAP[t]
  const byLower = PRODUCT_TYPE_LEAVES.find((v) => v.toLowerCase() === t.toLowerCase())
  if (byLower) return byLower
  return PRODUCT_TYPE.OTHER
}

export function findCategoryByProductType(productType: string): {
  l1: CategoryNode
  l2: CategoryNode
} | null {
  const normalized = normalizeProductType(productType)
  for (const l1 of PRODUCT_CATEGORY_TREE) {
    for (const l2 of l1.children ?? []) {
      if (l2.productType === normalized) return { l1, l2 }
    }
  }
  return null
}

export function findCategoryById(id: string): CategoryNode | null {
  for (const l1 of PRODUCT_CATEGORY_TREE) {
    if (l1.id === id) return l1
    for (const l2 of l1.children ?? []) {
      if (l2.id === id) return l2
    }
  }
  return null
}

/** Leaf product_types under an L1 id (or single leaf if id is L2). */
export function productTypesForCategoryId(id: string): string[] {
  const node = findCategoryById(id)
  if (!node) return []
  if (node.productType) return [node.productType]
  return (node.children ?? []).map((c) => c.productType!).filter(Boolean)
}

export function getCategoryInfo(productTypeOrId: string): {
  desc: string
  examples: string[]
  kind: CategoryKind
  icon: string
  label: string
} {
  const byId = findCategoryById(productTypeOrId)
  if (byId) {
    return {
      desc: byId.description,
      examples: byId.examples,
      kind: byId.kind,
      icon: byId.icon,
      label: byId.label,
    }
  }
  const hit = findCategoryByProductType(productTypeOrId)
  if (hit) {
    return {
      desc: hit.l2.description,
      examples: hit.l2.examples,
      kind: hit.l2.kind,
      icon: hit.l2.icon,
      label: hit.l2.label,
    }
  }
  return {
    desc: 'Uncategorized listings.',
    examples: ['Misc.'],
    kind: 'commerce',
    icon: 'other',
    label: 'Other',
  }
}

export const DEFAULT_EXPLORE_CATEGORY_ID = 'gift-cards'
export const DEFAULT_PRODUCT_TYPE = PRODUCT_TYPE.PC_WALLET_CARDS

/** Build /explore URL for an L1 aisle id or L2 shelf id. */
export function buildExploreCategoryHref(categoryId: string): string {
  const id = categoryId.trim()
  if (!id) return `/explore?type=${DEFAULT_EXPLORE_CATEGORY_ID}`
  const node = findCategoryById(id)
  if (node?.productType) {
    const parent = findCategoryByProductType(node.productType)
    if (parent) {
      return `/explore?type=${encodeURIComponent(parent.l1.id)}&sub=${encodeURIComponent(node.id)}`
    }
  }
  // L1 aisle id (e.g. game-top-up) must not fall through to findCategoryByProductType — unknown ids normalize to Other.
  if (node) {
    return `/explore?type=${encodeURIComponent(node.id)}`
  }
  const byLeaf = findCategoryByProductType(id)
  if (byLeaf) {
    return `/explore?type=${encodeURIComponent(byLeaf.l1.id)}&sub=${encodeURIComponent(byLeaf.l2.id)}`
  }
  return `/explore?type=${encodeURIComponent(id)}`
}

/** Resolve Explore ?type= & ?sub= into aisle + leaf filter (supports L2 id in type=). */
export function resolveExploreFromQuery(
  typeQ: string | undefined,
  subQ: string | undefined
): { l1Id: string; selectedLeaf: string | null; activeSubId: string | null } {
  const type = (typeQ ?? '').trim()
  const sub = (subQ ?? '').trim()

  const leafFromSub = (l1Id: string, subKey: string): string | null => {
    const l1 = findCategoryById(l1Id)
    const hit = (l1?.children ?? []).find(
      (c) =>
        c.id === subKey ||
        c.productType?.toLowerCase() === subKey.toLowerCase() ||
        c.label.toLowerCase() === subKey.toLowerCase()
    )
    return hit?.productType ?? null
  }

  const subIdFromSub = (l1Id: string, subKey: string): string | null => {
    const l1 = findCategoryById(l1Id)
    const hit = (l1?.children ?? []).find(
      (c) =>
        c.id === subKey ||
        c.productType?.toLowerCase() === subKey.toLowerCase() ||
        c.label.toLowerCase() === subKey.toLowerCase()
    )
    return hit?.id ?? null
  }

  if (sub) {
    const l1Id = type ? resolveExploreTypeToL1Id(type) : DEFAULT_EXPLORE_CATEGORY_ID
    return {
      l1Id,
      selectedLeaf: leafFromSub(l1Id, sub),
      activeSubId: subIdFromSub(l1Id, sub) ?? sub,
    }
  }

  if (!type) {
    return { l1Id: DEFAULT_EXPLORE_CATEGORY_ID, selectedLeaf: null, activeSubId: null }
  }

  const node = findCategoryById(type)
  if (node?.productType) {
    const parent = findCategoryByProductType(node.productType)
    return {
      l1Id: parent?.l1.id ?? DEFAULT_EXPLORE_CATEGORY_ID,
      selectedLeaf: node.productType,
      activeSubId: node.id,
    }
  }

  if (node) {
    return { l1Id: node.id, selectedLeaf: null, activeSubId: null }
  }

  const byLeaf = findCategoryByProductType(type)
  if (byLeaf) {
    return {
      l1Id: byLeaf.l1.id,
      selectedLeaf: byLeaf.l2.productType ?? null,
      activeSubId: byLeaf.l2.id,
    }
  }

  return { l1Id: resolveExploreTypeToL1Id(type), selectedLeaf: null, activeSubId: null }
}

function resolveExploreTypeToL1Id(q: string): string {
  if (!q) return DEFAULT_EXPLORE_CATEGORY_ID
  const byId = findCategoryById(q)
  if (byId) {
    if (byId.productType) {
      return findCategoryByProductType(byId.productType)?.l1.id ?? DEFAULT_EXPLORE_CATEGORY_ID
    }
    return byId.id
  }
  const byLeaf = findCategoryByProductType(q)
  if (byLeaf) return byLeaf.l1.id
  const byKey = PRODUCT_TYPE[q.toUpperCase().replace(/-/g, '_') as keyof typeof PRODUCT_TYPE]
  if (byKey) return findCategoryByProductType(byKey)?.l1.id ?? DEFAULT_EXPLORE_CATEGORY_ID
  return DEFAULT_EXPLORE_CATEGORY_ID
}

export const HOME_CATEGORY_STRIP_IDS = [
  'gift-cards',
  'game-top-up',
  'skins-items',
  'subscriptions',
  'keys-licenses',
  'accounts-boosting',
  'telecom-esim',
  'guides',
] as const
