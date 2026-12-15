import {
  SHARE_CARD_FONT,
  SHARE_CARD_H,
  SHARE_CARD_W,
  type ShareCardTheme,
} from '@/utils/shareProfileCard'

const roundRectPath = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] => {
  const chars = Array.from(text.replace(/\s+/g, ' ').trim())
  const lines: string[] = []
  let line = ''
  for (let i = 0; i < chars.length; i++) {
    const next = line + chars[i]
    if (ctx.measureText(next).width <= maxWidth || !line) {
      line = next
    } else {
      lines.push(line)
      line = chars[i]
      if (lines.length >= maxLines) break
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  if (lines.length === maxLines && chars.length > 0) {
    const last = lines[maxLines - 1]
    if (last.length > 1) lines[maxLines - 1] = last.slice(0, -1) + '…'
  }
  return lines
}

export type PaintProductShareCardOptions = {
  theme: ShareCardTheme
  title: string
  seller: string
  priceLabel: string
  cover: HTMLImageElement | null
  qr: HTMLImageElement | null
  host: string
}

/** Product share card for TG / X / Discord posts. */
export const paintProductShareCard = (
  canvas: HTMLCanvasElement,
  o: PaintProductShareCardOptions
) => {
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const W = SHARE_CARD_W
  const H = SHARE_CARD_H
  const FONT = SHARE_CARD_FONT

  ctx.clearRect(0, 0, W, H)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, o.theme.from)
  bg.addColorStop(1, o.theme.to)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)'
  ctx.shadowBlur = 60
  ctx.shadowOffsetY = 24
  ctx.fillStyle = '#ffffff'
  roundRectPath(ctx, 72, 100, 936, 1130, 56)
  ctx.fill()
  ctx.restore()

  // Cover
  const coverX = 120
  const coverY = 150
  const coverW = 840
  const coverH = 520
  roundRectPath(ctx, coverX, coverY, coverW, coverH, 28)
  ctx.save()
  ctx.clip()
  if (o.cover) {
    const scale = Math.max(coverW / o.cover.width, coverH / o.cover.height)
    const dw = o.cover.width * scale
    const dh = o.cover.height * scale
    ctx.drawImage(o.cover, coverX + (coverW - dw) / 2, coverY + (coverH - dh) / 2, dw, dh)
  } else {
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(coverX, coverY, coverW, coverH)
  }
  ctx.restore()

  const cx = W / 2
  ctx.fillStyle = '#0f172a'
  ctx.font = `700 48px ${FONT}`
  const titleLines = wrapText(ctx, o.title || 'Listing', 820, 2)
  titleLines.forEach((ln, i) => ctx.fillText(ln, cx, 740 + i * 56))

  ctx.fillStyle = '#64748b'
  ctx.font = `500 30px ${FONT}`
  const seller = o.seller ? `@${o.seller.replace(/^@/, '')}` : 'DeShop'
  ctx.fillText(seller, cx, 740 + titleLines.length * 56 + 16)

  if (o.priceLabel) {
    ctx.fillStyle = o.theme.accent
    ctx.font = `700 44px ${FONT}`
    ctx.fillText(o.priceLabel, cx, 740 + titleLines.length * 56 + 70)
  }

  const qrSize = 180
  if (o.qr) ctx.drawImage(o.qr, (W - qrSize) / 2, 1000, qrSize, qrSize)
  ctx.fillStyle = '#94a3b8'
  ctx.font = `500 26px ${FONT}`
  ctx.fillText('Scan to open listing', cx, 1220)

  ctx.fillStyle = '#ffffff'
  ctx.font = `700 44px ${FONT}`
  ctx.fillText('DeShop', cx, 1308)
  ctx.globalAlpha = 0.8
  ctx.font = `400 26px ${FONT}`
  ctx.fillText(o.host, cx, 1350)
  ctx.globalAlpha = 1
}
