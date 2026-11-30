#!/usr/bin/env node
/**
 * Draws the web app's install icons into client/public/.
 *
 *   node scripts/generate-pwa-icons.mjs
 *
 * ArtBeat has no logo yet (the native apps still carry Capacitor's default
 * icon), so this is a placeholder made only from what the app already uses:
 * the brand colour (tailwind brand-600) and the white map-pin glyph from the
 * map's venue sheet. When a real logo exists, replace the PNGs and delete this.
 *
 * Dependency-free on purpose: a few shapes rasterised with 4x4 supersampling
 * and written as PNG with node:zlib, so no image library joins the lockfile.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

const BRAND = [0xc0, 0x26, 0xd3] // tailwind brand-600, the app's primary button colour
const WHITE = [0xff, 0xff, 0xff]

// ─── PNG encoding ────────────────────────────────────────────────────────────

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

function encodePng(size, rgb) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 2 // colour type: RGB (opaque — iOS and maskable icons want no alpha)
  const raw = Buffer.alloc(size * (size * 3 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0 // filter: none
    rgb.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ─── Shape ───────────────────────────────────────────────────────────────────

/**
 * Is (x, y) — in units where the icon is 1×1 — on the white pin?
 * `scale` is the pin's height as a fraction of the icon.
 *
 * The pin is a circle plus the cone of its two tangents down to the tip,
 * with a round hole: the same teardrop as the venue-sheet icon.
 */
function onPin(x, y, scale) {
  const R = 0.3 * scale            // head radius
  const d = 0.62 * scale           // head centre → tip
  const cx = 0.5
  const cy = 0.5 - (d - R) / 2     // centre the whole pin vertically
  const tipY = cy + d
  const hole = 0.42 * R

  const dx = x - cx, dy = y - cy
  const r2 = dx * dx + dy * dy
  if (r2 <= hole * hole) return false
  if (r2 <= R * R) return true

  // The cone, from the tangent points (R²/d below the centre) down to the tip.
  if (y < cy + (R * R) / d || y > tipY) return false
  const halfWidthAtY = (tipY - y) * Math.tan(Math.asin(R / d))
  return Math.abs(dx) <= halfWidthAtY
}

function draw(size, pinScale) {
  const rgb = Buffer.alloc(size * size * 3)
  const S = 4 // supersampling per axis
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let hits = 0
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          if (onPin((px + (sx + 0.5) / S) / size, (py + (sy + 0.5) / S) / size, pinScale)) hits++
        }
      }
      const a = hits / (S * S)
      const o = (py * size + px) * 3
      for (let c = 0; c < 3; c++) rgb[o + c] = Math.round(BRAND[c] * (1 - a) + WHITE[c] * a)
    }
  }
  return encodePng(size, rgb)
}

// ─── Output ──────────────────────────────────────────────────────────────────

// Full-bleed squares everywhere: Android masks them, iOS rounds the corners.
// The maskable one keeps the pin inside the central 80% safe zone with room
// to spare; the others can be a little bolder.
const ICONS = [
  { file: 'pwa-192x192.png',          size: 192, pin: 0.62 },
  { file: 'pwa-512x512.png',          size: 512, pin: 0.62 },
  { file: 'pwa-maskable-512x512.png', size: 512, pin: 0.5 },
  { file: 'apple-touch-icon.png',     size: 180, pin: 0.58 },
  { file: 'favicon-32x32.png',        size: 32,  pin: 0.72 },
]

mkdirSync(OUT, { recursive: true })
for (const { file, size, pin } of ICONS) {
  writeFileSync(join(OUT, file), draw(size, pin))
  console.log(`wrote public/${file}`)
}
