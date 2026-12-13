#!/usr/bin/env node
/**
 * Local: remap legacy crypto-directory product_type → virtual-goods leaves.
 * Usage: node scripts/migrate-product-types.mjs
 *
 * Requires mysql client + local deshopserver DB (same defaults as other seed scripts).
 */
import { execSync } from 'node:child_process'

const MAP = {
  AI: 'Software & AI Subs',
  DeFi: 'Wallet & DeFi Guides',
  'Trading & Exchange': 'Other Guides',
  Wallet: 'Wallet & DeFi Guides',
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
  // Keep as Guides leaves:
  // 'Open Source', 'Payments', 'Developer Tools', 'Infrastructure', 'Other'
}

const mysql = (sql) =>
  execSync(`mysql -uadmin -p123456 -h127.0.0.1 deshopserver -N -e ${JSON.stringify(sql)}`, {
    encoding: 'utf8',
  }).trim()

console.log('Before:')
console.log(mysql('SELECT product_type, COUNT(*) c FROM market_products WHERE status=1 GROUP BY product_type ORDER BY c DESC;'))

for (const [from, to] of Object.entries(MAP)) {
  const n = mysql(
    `UPDATE market_products SET product_type=${JSON.stringify(to)} WHERE product_type=${JSON.stringify(from)} AND status=1; SELECT ROW_COUNT();`
  )
  console.log(`${from} → ${to}: ${n.split('\n').pop()}`)
}

console.log('After:')
console.log(mysql('SELECT product_type, COUNT(*) c FROM market_products WHERE status=1 GROUP BY product_type ORDER BY c DESC;'))
