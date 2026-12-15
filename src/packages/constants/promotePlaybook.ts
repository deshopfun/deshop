import { PRODUCT_TYPE } from './market'

/** Content checklist for Featured (is_promote) comparison / SEO listings. */
export type PromoteFieldGuide = {
  field: string
  why: string
  example: string
}

export type PromoteSeedListing = {
  title: string
  slugHint: string
  vendor: string
  productType: string
  positioning: string
  audience: string
  website: string
  pricingUrl: string
  highlights: { title: string; description: string }[]
  specs: { label: string; value: string }[]
  faqs: { question: string; answer: string }[]
  storyAngle: string
  compareAgainst: string[]
}

export const PROMOTE_FIELD_GUIDE: PromoteFieldGuide[] = [
  {
    field: 'Title',
    why: 'Search + scan: brand + job-to-be-done',
    example: 'NOWPayments — crypto payment gateway for merchants',
  },
  {
    field: 'Website',
    why: 'Primary outbound trust link (homepage / docs)',
    example: 'https://nowpayments.io',
  },
  {
    field: 'Plan image + caption',
    why: 'Capture official pricing table; caption must include verify date',
    example: 'Pricing summary · verified 2026-12-13 · check official site for changes',
  },
  {
    field: 'Plan image website',
    why: 'Deep link to pricing / signup (main CTA)',
    example: 'https://nowpayments.io/pricing',
  },
  {
    field: 'Highlights (3–5)',
    why: 'Decision bullets: who it’s for, free vs paid, key limit',
    example: 'Self-host free tier · 300+ coins · non-custodial option',
  },
  {
    field: 'Specs',
    why: 'Comparable rows across listings in the same category',
    example: 'Settlement · Supported assets · Fees · Custody · Regions',
  },
  {
    field: 'FAQs (3+)',
    why: 'Long-tail SEO + objection handling',
    example: 'Do I need KYC? Can I self-host? What chains are supported?',
  },
  {
    field: 'Story',
    why: 'One SEO article per listing; link back to this product',
    example: '“BTCPay vs NOWPayments for indie sellers (2026)”',
  },
]

/**
 * First Payments wedge: 5 well-known services (mix free/self-host + paid SaaS).
 * Use as create-form guidance — verify every URL/price against official sources before publish.
 */
export const PAYMENTS_PROMOTE_SEEDS: PromoteSeedListing[] = [
  {
    title: 'BTCPay Server — self-hosted crypto payments',
    slugHint: 'btcpay-server',
    vendor: 'BTCPay Server',
    productType: PRODUCT_TYPE.PAYMENTS,
    positioning: 'Open-source, self-hosted Bitcoin (and more) payment processor with no fees to a middleman.',
    audience: 'Merchants who want non-custodial checkout and can run their own node/stack.',
    website: 'https://btcpayserver.org',
    pricingUrl: 'https://btcpayserver.org/',
    highlights: [
      {
        title: 'No processor fees',
        description: 'You host it; no cut to a payment SaaS for receiving funds.',
      },
      {
        title: 'Non-custodial by design',
        description: 'Funds go to wallets you control, not a third-party balance.',
      },
      {
        title: 'Best if you can operate infra',
        description: 'Requires hosting or a managed BTCPay host — not one-click SaaS.',
      },
    ],
    specs: [
      { label: 'Model', value: 'Open source / self-host (or third-party host)' },
      { label: 'Custody', value: 'Non-custodial' },
      { label: 'Fees to protocol vendor', value: 'None (hosting costs still apply)' },
      { label: 'Primary assets', value: 'Bitcoin-focused; ecosystem integrations vary' },
      { label: 'Best for', value: 'Sovereignty-first merchants, technical teams' },
    ],
    faqs: [
      {
        question: 'Is BTCPay Server free?',
        answer:
          'The software is free and open source. You still pay for hosting, electricity, and any managed host you choose.',
      },
      {
        question: 'Do I need to run a full node?',
        answer:
          'You can self-host with your own stack or use a community/commercial BTCPay host. Check current docs for supported setups.',
      },
      {
        question: 'Who should not use it?',
        answer:
          'Teams that need a fully managed SaaS with SLAs and no ops ownership may prefer a hosted gateway.',
      },
    ],
    storyAngle: 'When self-hosting beats SaaS crypto gateways for indie merchants',
    compareAgainst: ['NOWPayments', 'OpenNode', 'BitPay'],
  },
  {
    title: 'NOWPayments — crypto payment gateway',
    slugHint: 'nowpayments',
    vendor: 'NOWPayments',
    productType: PRODUCT_TYPE.PAYMENTS,
    positioning: 'Hosted crypto payments API with broad coin coverage for online merchants.',
    audience: 'SaaS and e-commerce sellers who want quick integration without running a node.',
    website: 'https://nowpayments.io',
    pricingUrl: 'https://nowpayments.io/pricing',
    highlights: [
      {
        title: 'Wide asset coverage',
        description: 'Large list of cryptocurrencies for checkout (verify current catalog).',
      },
      {
        title: 'Hosted API',
        description: 'Faster to ship than self-hosting a full payment stack.',
      },
      {
        title: 'Fee tradeoff',
        description: 'Convenience vs processor fees — compare tiers on the official pricing page.',
      },
    ],
    specs: [
      { label: 'Model', value: 'Hosted payment gateway' },
      { label: 'Custody', value: 'Custodial / platform-managed (verify current terms)' },
      { label: 'Integration', value: 'API / plugins / invoices' },
      { label: 'Pricing', value: 'See official pricing page (verify date in caption)' },
      { label: 'Best for', value: 'Merchants who want speed-to-market over self-hosting' },
    ],
    faqs: [
      {
        question: 'How is this different from BTCPay?',
        answer:
          'NOWPayments is a hosted gateway; BTCPay is self-hosted software. Trade ops burden for platform fees and coverage.',
      },
      {
        question: 'Where do I see exact fees?',
        answer:
          'Always use the official pricing URL linked on this page — fees and coin lists change.',
      },
      {
        question: 'Can I settle to fiat?',
        answer: 'Depends on product options and region; confirm on the official site before integrating.',
      },
    ],
    storyAngle: 'Picking a hosted crypto gateway when you cannot run BTCPay',
    compareAgainst: ['BTCPay Server', 'BitPay', 'Coinbase Commerce'],
  },
  {
    title: 'Coinbase Commerce — accept crypto with Coinbase',
    slugHint: 'coinbase-commerce',
    vendor: 'Coinbase',
    productType: PRODUCT_TYPE.PAYMENTS,
    positioning: 'Merchant crypto checkout under the Coinbase brand, aimed at simple acceptance flows.',
    audience: 'Businesses that want a recognized brand and straightforward crypto invoicing.',
    website: 'https://www.coinbase.com/commerce',
    pricingUrl: 'https://www.coinbase.com/commerce',
    highlights: [
      {
        title: 'Brand familiarity',
        description: 'Buyers often already know Coinbase — useful for trust at checkout.',
      },
      {
        title: 'Simpler merchant onboarding',
        description: 'Less ops than self-hosting; follow Coinbase’s current Commerce docs.',
      },
      {
        title: 'Ecosystem coupling',
        description: 'Best when you’re fine living inside Coinbase’s product constraints.',
      },
    ],
    specs: [
      { label: 'Model', value: 'Hosted merchant crypto payments' },
      { label: 'Provider', value: 'Coinbase' },
      { label: 'Pricing', value: 'Confirm on official Commerce pages' },
      { label: 'Best for', value: 'Brand-sensitive merchants, US/global mainstream buyers' },
      { label: 'Watch-outs', value: 'Region, asset, and product availability change — verify before launch' },
    ],
    faqs: [
      {
        question: 'Is Coinbase Commerce still the right product name?',
        answer:
          'Coinbase renames and migrates products — always open the official link on this page before integrating.',
      },
      {
        question: 'Who is it not for?',
        answer:
          'Teams that need maximum asset coverage or fully non-custodial self-host may prefer BTCPay or multi-coin gateways.',
      },
      {
        question: 'How do I compare fees?',
        answer: 'Put the official fee/pricing page in Plan image website and cite the verify date in the caption.',
      },
    ],
    storyAngle: 'Coinbase Commerce vs specialist crypto gateways in 2026',
    compareAgainst: ['BitPay', 'NOWPayments', 'OpenNode'],
  },
  {
    title: 'OpenNode — Bitcoin payments for business',
    slugHint: 'opennode',
    vendor: 'OpenNode',
    productType: PRODUCT_TYPE.PAYMENTS,
    positioning: 'Bitcoin-focused payments platform for businesses that want BTC rails without full self-hosting.',
    audience: 'Merchants prioritizing Bitcoin (and Lightning where offered) with a managed service.',
    website: 'https://www.opennode.com',
    pricingUrl: 'https://www.opennode.com/pricing',
    highlights: [
      {
        title: 'Bitcoin-first',
        description: 'Strong fit when BTC is the main acceptance currency.',
      },
      {
        title: 'Managed alternative to BTCPay',
        description: 'Less infrastructure ownership than pure self-host.',
      },
      {
        title: 'Compare Lightning & settlement options',
        description: 'Confirm current Lightning/fiat features on the official site.',
      },
    ],
    specs: [
      { label: 'Model', value: 'Managed Bitcoin payments' },
      { label: 'Primary asset', value: 'Bitcoin (verify Lightning / extras officially)' },
      { label: 'Pricing', value: 'Official pricing page' },
      { label: 'Best for', value: 'BTC-heavy checkout, businesses avoiding full self-host' },
      { label: 'Compare with', value: 'BTCPay Server, BitPay' },
    ],
    faqs: [
      {
        question: 'OpenNode vs BTCPay?',
        answer:
          'OpenNode is managed; BTCPay is self-hosted. Choose based on ops capacity vs fee/control preferences.',
      },
      {
        question: 'Do they support altcoins?',
        answer: 'Product scope changes — do not assume multi-coin; verify on the official site.',
      },
      {
        question: 'What should the Story cover?',
        answer: 'Settlement speed, Lightning availability, and fee comparison against BitPay/BTCPay.',
      },
    ],
    storyAngle: 'Managed Bitcoin checkout: OpenNode for teams that will not self-host',
    compareAgainst: ['BTCPay Server', 'BitPay'],
  },
  {
    title: 'BitPay — crypto invoice & payment tools',
    slugHint: 'bitpay',
    vendor: 'BitPay',
    productType: PRODUCT_TYPE.PAYMENTS,
    positioning: 'Established crypto payments and invoicing provider used by many online businesses.',
    audience: 'Merchants that want a mature vendor with invoices, plugins, and established integrations.',
    website: 'https://bitpay.com',
    pricingUrl: 'https://bitpay.com/pricing',
    highlights: [
      {
        title: 'Mature merchant tooling',
        description: 'Invoices, plugins, and business workflows from a long-running provider.',
      },
      {
        title: 'Known brand in crypto payments',
        description: 'Useful when counterparties already recognize BitPay.',
      },
      {
        title: 'Price the convenience',
        description: 'Compare fee schedule and settlement options against lighter gateways.',
      },
    ],
    specs: [
      { label: 'Model', value: 'Hosted crypto payments / invoicing' },
      { label: 'Pricing', value: 'Official BitPay pricing' },
      { label: 'Best for', value: 'Businesses wanting established merchant tooling' },
      { label: 'Compare with', value: 'NOWPayments, Coinbase Commerce, OpenNode' },
      { label: 'Verify before go-live', value: 'Supported assets, fees, KYC, and settlement currency' },
    ],
    faqs: [
      {
        question: 'Is BitPay cheaper than NOWPayments?',
        answer:
          'It depends on volume, assets, and settlement — capture both pricing pages with verify dates and compare side by side.',
      },
      {
        question: 'Can I use BitPay only for invoicing?',
        answer: 'BitPay offers multiple merchant products; link the specific product page you evaluated.',
      },
      {
        question: 'What belongs in Specs?',
        answer: 'Fees, settlement, supported coins, plugins, and regions — keep labels consistent across Payments listings.',
      },
    ],
    storyAngle: 'BitPay for invoice-heavy merchants: what to check before integrating',
    compareAgainst: ['NOWPayments', 'Coinbase Commerce', 'OpenNode'],
  },
]

export const PAYMENTS_COMPARE_SPEC_LABELS = [
  'Model',
  'Custody',
  'Pricing',
  'Primary assets',
  'Best for',
] as const

/** Spec rows for Open Source Featured guides (pricing / license compare). */
export const OPEN_SOURCE_COMPARE_SPEC_LABELS = [
  'License',
  'Pricing',
  'Self-host',
  'Primary stack',
  'Best for',
] as const
