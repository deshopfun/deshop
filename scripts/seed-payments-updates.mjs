#!/usr/bin/env node
/**
 * Seed Hot updates for the 5 local Payments Featured listings.
 */
import { execSync } from 'node:child_process'

const API = process.env.DESHOP_API || 'http://127.0.0.1:8899/api'
const EMAIL = process.env.SEED_EMAIL || 'zhongmingyang2000@gmail.com'
const CODE = process.env.SEED_CODE || '654321'

const UPDATES = [
  {
    slug: 'btcpay-server',
    title: 'Plugin ecosystem & Greenfield API notes',
    summary:
      'Self-host merchants should re-check supported plugins and Greenfield API scopes before upgrading. Verify on btcpayserver.org.',
    source_url: 'https://btcpayserver.org',
  },
  {
    slug: 'nowpayments',
    title: 'Pricing page refresh — re-verify fees',
    summary:
      'Hosted gateway fee schedules change often. Capture the official pricing URL with today’s date before integrating.',
    source_url: 'https://nowpayments.io/pricing',
  },
  {
    slug: 'coinbase-commerce',
    title: 'Product naming / migration watch',
    summary:
      'Coinbase merchant products rename over time. Confirm the live Commerce entry point before linking buyers.',
    source_url: 'https://www.coinbase.com/commerce',
  },
  {
    slug: 'opennode',
    title: 'Lightning & settlement checklist',
    summary:
      'Managed Bitcoin checkout: confirm Lightning availability and settlement options on the official pricing page.',
    source_url: 'https://www.opennode.com/pricing',
  },
  {
    slug: 'bitpay',
    title: 'Invoice tooling update check',
    summary:
      'For invoice-heavy merchants, re-check plugins, KYC, and fee tiers on BitPay’s pricing docs before go-live.',
    source_url: 'https://bitpay.com/pricing',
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

async function main() {
  redisSetLoginCode()
  const login = await api('/client/login-by-code', {
    method: 'POST',
    body: { email: EMAIL, code: CODE },
  })
  const token = login.auth
  console.log(`Logged in as ${login.username}`)

  for (const row of UPDATES) {
    const product = await api(`/client/product/product-by-unique?slug=${encodeURIComponent(row.slug)}`, {
      token,
    })
    const created = await api('/client/product/product-update', {
      method: 'POST',
      token,
      body: {
        product_id: product.product_id,
        title: row.title,
        summary: row.summary,
        source_url: row.source_url,
      },
    })
    console.log(`✓ ${row.slug} → update_id=${created.update_id}`)
  }
  console.log('Done.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
