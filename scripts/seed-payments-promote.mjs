#!/usr/bin/env node
/**
 * Local-only: seed 5 Featured Payments comparison listings for GTM wedge.
 * Usage: node scripts/seed-payments-promote.mjs
 */
import { execSync } from 'node:child_process'

const API = process.env.DESHOP_API || 'http://127.0.0.1:8899/api'
const EMAIL = process.env.SEED_EMAIL || 'zhongmingyang2000@gmail.com'
const CODE = process.env.SEED_CODE || '654321'
const COVER = '/images/deshop_20261202054307-ilxMwv.png'
const VERIFY = '2026-12-13'

const SEEDS = [
  {
    title: 'BTCPay Server — self-hosted crypto payments',
    slug: 'btcpay-server',
    vendor: 'BTCPay Server',
    website: 'https://btcpayserver.org',
    pricingUrl: 'https://btcpayserver.org/',
    positioning:
      'Open-source, self-hosted Bitcoin payment processor with no middleman fees. Best for merchants who want non-custodial checkout and can run infra.',
    audience: 'Sovereignty-first merchants and technical teams.',
    highlights: [
      { title: 'No processor fees', description: 'You host it; no cut to a payment SaaS for receiving funds.' },
      { title: 'Non-custodial by design', description: 'Funds go to wallets you control, not a third-party balance.' },
      { title: 'Ops required', description: 'Needs hosting or a managed BTCPay host — not one-click SaaS.' },
    ],
    specs: [
      { label: 'Model', value: 'Open source / self-host (or third-party host)' },
      { label: 'Custody', value: 'Non-custodial' },
      { label: 'Pricing', value: 'Software free · hosting costs apply · verify ' + VERIFY },
      { label: 'Primary assets', value: 'Bitcoin-focused; ecosystem integrations vary' },
      { label: 'Best for', value: 'Sovereignty-first merchants, technical teams' },
    ],
    faqs: [
      {
        question: 'Is BTCPay Server free?',
        answer:
          'The software is free and open source. You still pay for hosting and any managed host you choose.',
      },
      {
        question: 'Do I need to run a full node?',
        answer:
          'You can self-host or use a community/commercial BTCPay host. Check current docs for supported setups.',
      },
      {
        question: 'Who should not use it?',
        answer:
          'Teams that need fully managed SaaS with SLAs and no ops ownership may prefer a hosted gateway.',
      },
    ],
    story: {
      slug: 'btcpay-vs-hosted-gateways-2026',
      title: 'When self-hosting beats SaaS crypto gateways',
      subTitle: 'BTCPay Server for indie merchants who can run infra',
      body: `<p>If you want non-custodial Bitcoin checkout and are willing to operate hosting, <strong>BTCPay Server</strong> removes processor middleman fees.</p><p>Compare it with hosted gateways like NOWPayments or BitPay when speed-to-market matters more than ops ownership. Always verify fees and features on the official site — this Deshop page is a selection guide, not a live price oracle.</p><p><a href="/products/btcpay-server">Open the BTCPay pricing guide on Deshop</a>.</p>`,
    },
    compare: ['NOWPayments', 'OpenNode', 'BitPay'],
  },
  {
    title: 'NOWPayments — crypto payment gateway',
    slug: 'nowpayments',
    vendor: 'NOWPayments',
    website: 'https://nowpayments.io',
    pricingUrl: 'https://nowpayments.io/pricing',
    positioning:
      'Hosted crypto payments API with broad coin coverage. Built for merchants who want integration without running a node.',
    audience: 'SaaS and e-commerce sellers prioritizing speed-to-market.',
    highlights: [
      { title: 'Wide asset coverage', description: 'Large cryptocurrency catalog for checkout (verify live list).' },
      { title: 'Hosted API', description: 'Faster to ship than self-hosting a full payment stack.' },
      { title: 'Fee tradeoff', description: 'Convenience vs processor fees — compare official tiers.' },
    ],
    specs: [
      { label: 'Model', value: 'Hosted payment gateway' },
      { label: 'Custody', value: 'Platform-managed (verify current terms)' },
      { label: 'Pricing', value: 'See official pricing · verify ' + VERIFY },
      { label: 'Primary assets', value: 'Multi-coin (confirm catalog officially)' },
      { label: 'Best for', value: 'Merchants who want speed over self-hosting' },
    ],
    faqs: [
      {
        question: 'How is this different from BTCPay?',
        answer:
          'NOWPayments is hosted; BTCPay is self-hosted. Trade ops burden for platform fees and coverage.',
      },
      {
        question: 'Where do I see exact fees?',
        answer: 'Use the official pricing URL linked on this page — fees and coin lists change.',
      },
      {
        question: 'Can I settle to fiat?',
        answer: 'Depends on product options and region; confirm on the official site before integrating.',
      },
    ],
    story: {
      slug: 'hosted-crypto-gateway-when-not-btcpay',
      title: 'Picking a hosted crypto gateway',
      subTitle: 'When you cannot run BTCPay',
      body: `<p><strong>NOWPayments</strong> is a typical hosted gateway choice when you need multi-coin checkout without ops ownership.</p><p>Compare fee schedules and custody terms against BitPay and Coinbase Commerce. Deshop Featured pages help you shortlist; always confirm pricing on the vendor site.</p><p><a href="/products/nowpayments">Open the NOWPayments guide</a>.</p>`,
    },
    compare: ['BTCPay Server', 'BitPay', 'Coinbase Commerce'],
  },
  {
    title: 'Coinbase Commerce — accept crypto with Coinbase',
    slug: 'coinbase-commerce',
    vendor: 'Coinbase',
    website: 'https://www.coinbase.com/commerce',
    pricingUrl: 'https://www.coinbase.com/commerce',
    positioning:
      'Merchant crypto checkout under the Coinbase brand for simpler acceptance flows.',
    audience: 'Businesses that want a recognized brand and straightforward crypto invoicing.',
    highlights: [
      { title: 'Brand familiarity', description: 'Buyers often already know Coinbase — useful for trust.' },
      { title: 'Simpler onboarding', description: 'Less ops than self-hosting; follow current Commerce docs.' },
      { title: 'Ecosystem coupling', description: 'Best when you accept Coinbase product constraints.' },
    ],
    specs: [
      { label: 'Model', value: 'Hosted merchant crypto payments' },
      { label: 'Custody', value: 'Provider-managed (verify terms)' },
      { label: 'Pricing', value: 'Confirm on official Commerce pages · verify ' + VERIFY },
      { label: 'Primary assets', value: 'Coinbase-supported assets (confirm live)' },
      { label: 'Best for', value: 'Brand-sensitive merchants, mainstream buyers' },
    ],
    faqs: [
      {
        question: 'Is the product name still Commerce?',
        answer:
          'Coinbase renames and migrates products — always open the official link before integrating.',
      },
      {
        question: 'Who is it not for?',
        answer:
          'Teams needing maximum asset coverage or fully non-custodial self-host may prefer BTCPay or multi-coin gateways.',
      },
      {
        question: 'How do I compare fees?',
        answer: 'Capture the official fee page with a verify date and compare side by side on Deshop.',
      },
    ],
    story: {
      slug: 'coinbase-commerce-vs-specialist-gateways',
      title: 'Coinbase Commerce vs specialist gateways',
      subTitle: 'Brand trust versus coverage and fees in 2026',
      body: `<p><strong>Coinbase Commerce</strong> helps when brand recognition matters at checkout.</p><p>Weigh that against specialist gateways for asset coverage and fee schedules. Use Deshop specs rows (Model / Custody / Pricing / Assets / Best for) to keep comparisons honest.</p><p><a href="/products/coinbase-commerce">Open the Coinbase Commerce guide</a>.</p>`,
    },
    compare: ['BitPay', 'NOWPayments', 'OpenNode'],
  },
  {
    title: 'OpenNode — Bitcoin payments for business',
    slug: 'opennode',
    vendor: 'OpenNode',
    website: 'https://www.opennode.com',
    pricingUrl: 'https://www.opennode.com/pricing',
    positioning:
      'Bitcoin-focused payments for businesses that want BTC rails without full self-hosting.',
    audience: 'Merchants prioritizing Bitcoin (and Lightning where offered) with a managed service.',
    highlights: [
      { title: 'Bitcoin-first', description: 'Strong fit when BTC is the main acceptance currency.' },
      { title: 'Managed vs BTCPay', description: 'Less infrastructure ownership than pure self-host.' },
      { title: 'Check Lightning & settlement', description: 'Confirm current features on the official site.' },
    ],
    specs: [
      { label: 'Model', value: 'Managed Bitcoin payments' },
      { label: 'Custody', value: 'Managed service (verify terms)' },
      { label: 'Pricing', value: 'Official pricing page · verify ' + VERIFY },
      { label: 'Primary assets', value: 'Bitcoin (verify Lightning / extras officially)' },
      { label: 'Best for', value: 'BTC-heavy checkout without full self-host' },
    ],
    faqs: [
      {
        question: 'OpenNode vs BTCPay?',
        answer:
          'OpenNode is managed; BTCPay is self-hosted. Choose based on ops capacity vs fee/control preferences.',
      },
      {
        question: 'Do they support altcoins?',
        answer: 'Product scope changes — do not assume multi-coin; verify officially.',
      },
      {
        question: 'What should a Story cover?',
        answer: 'Settlement speed, Lightning availability, and fees versus BitPay/BTCPay.',
      },
    ],
    story: {
      slug: 'opennode-managed-bitcoin-checkout',
      title: 'Managed Bitcoin checkout with OpenNode',
      subTitle: 'For teams that will not self-host BTCPay',
      body: `<p><strong>OpenNode</strong> sits between pure self-host and multi-coin SaaS gateways.</p><p>Use it when Bitcoin is the priority and you want a managed stack. Compare fee and Lightning options against BTCPay and BitPay before integrating.</p><p><a href="/products/opennode">Open the OpenNode guide</a>.</p>`,
    },
    compare: ['BTCPay Server', 'BitPay'],
  },
  {
    title: 'BitPay — crypto invoice & payment tools',
    slug: 'bitpay',
    vendor: 'BitPay',
    website: 'https://bitpay.com',
    pricingUrl: 'https://bitpay.com/pricing',
    positioning:
      'Established crypto payments and invoicing provider with mature merchant tooling.',
    audience: 'Merchants that want invoices, plugins, and a long-running vendor.',
    highlights: [
      { title: 'Mature merchant tooling', description: 'Invoices, plugins, and business workflows.' },
      { title: 'Known brand', description: 'Useful when counterparties already recognize BitPay.' },
      { title: 'Price the convenience', description: 'Compare fee schedule and settlement vs lighter gateways.' },
    ],
    specs: [
      { label: 'Model', value: 'Hosted crypto payments / invoicing' },
      { label: 'Custody', value: 'Provider-managed (verify terms)' },
      { label: 'Pricing', value: 'Official BitPay pricing · verify ' + VERIFY },
      { label: 'Primary assets', value: 'Confirm supported assets officially' },
      { label: 'Best for', value: 'Businesses wanting established merchant tooling' },
    ],
    faqs: [
      {
        question: 'Is BitPay cheaper than NOWPayments?',
        answer:
          'Depends on volume, assets, and settlement — capture both pricing pages with verify dates.',
      },
      {
        question: 'Can I use BitPay only for invoicing?',
        answer: 'BitPay offers multiple products; link the specific product page you evaluated.',
      },
      {
        question: 'What belongs in Specs?',
        answer: 'Fees, settlement, coins, plugins, and regions — keep labels consistent across Payments listings.',
      },
    ],
    story: {
      slug: 'bitpay-invoice-heavy-merchants',
      title: 'BitPay for invoice-heavy merchants',
      subTitle: 'What to check before integrating in 2026',
      body: `<p><strong>BitPay</strong> is often shortlisted for invoicing and plugin ecosystems.</p><p>Before go-live, verify fees, KYC, supported assets, and settlement currency on the official site. Deshop Featured pages are for comparison, not a substitute for vendor docs.</p><p><a href="/products/bitpay">Open the BitPay guide</a>.</p>`,
    },
    compare: ['NOWPayments', 'Coinbase Commerce', 'OpenNode'],
  },
]

function redisSetLoginCode() {
  const key = `LOGIN_CODE_${EMAIL.toLowerCase()}`
  execSync(`redis-cli -n 6 SET ${JSON.stringify(key)} ${JSON.stringify(CODE)} EX 300`, {
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: token } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json()
  if (!json.result) {
    throw new Error(`${method} ${path}: ${json.message || JSON.stringify(json)}`)
  }
  return json.data
}

function bodyHtml(seed) {
  const compares = seed.compare.map((c) => `<li>${c}</li>`).join('')
  return `<p>${seed.positioning}</p><p><strong>Who it's for:</strong> ${seed.audience}</p><p><strong>Compare against:</strong></p><ul>${compares}</ul><p>Pricing and features change. Caption on this page includes verify date <strong>${VERIFY}</strong> — confirm on the official site before you buy or integrate.</p>`
}

async function main() {
  console.log(`Seeding as ${EMAIL} …`)
  await redisSetLoginCode()
  const login = await api('/client/login-by-code', {
    method: 'POST',
    body: { email: EMAIL, code: CODE },
  })
  const token = login.auth
  console.log(`Logged in as ${login.username} (${login.email})`)

  const created = []

  for (const seed of SEEDS) {
    console.log(`\n→ ${seed.slug}`)
    let productId
    try {
      const createdProduct = await api('/client/product/product', {
        method: 'POST',
        token,
        body: {
          title: seed.title,
          slug: seed.slug,
          body_html: bodyHtml(seed),
          product_type: 'Payments',
          tags: 'payments,crypto,gateway,pricing,featured',
          vendor: seed.vendor,
          website: seed.website,
          video: '',
          is_promote: 'true',
          plan_image: COVER,
          plan_image_caption: `Pricing summary · verified ${VERIFY} · check official site for changes`,
          plan_image_website: seed.pricingUrl,
          delivery_mode: 'manual',
          delivery_type: 'manual_note',
          images: [{ src: COVER, width: 1200, height: 675 }],
          options: [{ name: 'Guide', value: 'Featured' }],
        },
      })
      productId = createdProduct.product_id
      console.log(`  created product_id=${productId}`)
    } catch (e) {
      if (String(e.message).toLowerCase().includes('slug')) {
        console.log(`  slug exists, fetching existing…`)
        const existing = await api(
          `/client/product/product-by-unique?slug=${encodeURIComponent(seed.slug)}`,
          { token }
        )
        productId = existing.product_id
      } else {
        throw e
      }
    }

    await api('/client/product/product-base', {
      method: 'PUT',
      token,
      body: {
        product_id: productId,
        title: seed.title,
        slug: seed.slug,
        body_html: bodyHtml(seed),
        product_type: 'Payments',
        tags: 'payments,crypto,gateway,pricing,featured',
        vendor: seed.vendor,
        website: seed.website,
        is_promote: 'true',
        plan_image: COVER,
        plan_image_caption: `Pricing summary · verified ${VERIFY} · check official site for changes`,
        plan_image_website: seed.pricingUrl,
        product_status: 'active',
      },
    })
    console.log('  activated + promote fields set')

    await api('/client/product/product-highlight', {
      method: 'PUT',
      token,
      body: { product_id: productId, highlights: seed.highlights },
    })
    await api('/client/product/product-spec', {
      method: 'PUT',
      token,
      body: { product_id: productId, specs: seed.specs },
    })
    await api('/client/product/product-faq', {
      method: 'PUT',
      token,
      body: { product_id: productId, faqs: seed.faqs },
    })
    console.log('  highlights / specs / faqs updated')

    try {
      await api('/client/product/product-story', {
        method: 'POST',
        token,
        body: {
          product_id: productId,
          slug: seed.story.slug,
          title: seed.story.title,
          sub_title: seed.story.subTitle,
          body_html: seed.story.body,
          cover_image: COVER,
          cover_image_caption: `${seed.vendor} · selection guide`,
          story_status: 'active',
        },
      })
      console.log(`  story /story/${seed.story.slug}`)
    } catch (e) {
      console.log(`  story skipped: ${e.message}`)
    }

    created.push({
      title: seed.title,
      product: `http://127.0.0.1:9999/products/${seed.slug}`,
      story: `http://127.0.0.1:9999/story/${seed.story.slug}`,
    })
  }

  console.log('\nDone. Account:')
  console.log(`  email: ${EMAIL}`)
  console.log(`  username: ${login.username}`)
  console.log(`  uuid: ${login.uuid}`)
  console.log('\nListings:')
  for (const row of created) {
    console.log(`  - ${row.title}`)
    console.log(`    ${row.product}`)
    console.log(`    ${row.story}`)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
