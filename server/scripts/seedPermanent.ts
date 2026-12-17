/**
 * Seed permanent collections from data/permanent-collections.json.
 *
 * Permanent collections are curated, not crawled: listing sites do not
 * advertise them because they are not news, so no scraper will ever find them.
 * They are also the app's most durable content — always accurate, never
 * expiring, immune to a broken selector.
 *
 * Idempotent. Matches on venue + title, so editing the JSON updates the row
 * instead of creating a second one. Rows are marked `sourceName: 'curated'`,
 * which is also how takedown detection knows to leave them alone.
 *
 * Run with `npm run db:seed-permanent`. Pass `--dry` to preview.
 */

import { PrismaClient, Admission, VenueType } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'
import * as fs from 'fs'
import { MILAN_VENUES, normalizeForMatch } from './venues'
import { geocodeVenue } from './geocode'
import { setArtForms } from './artFormTags'
import { ensureMilanCity } from './milanCity'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

export const CURATED_SOURCE = 'curated'

interface CollectionSeed {
  venue:        string
  title:        string
  description:  string
  artForms:     string[]
  admission:    'FREE' | 'PAID' | 'UNKNOWN'
  priceCents?:  number
}

/**
 * Upserts every curated collection. Also used by `prisma/seed.ts`, which is why
 * it creates Milan when missing: on an empty database nothing else has yet.
 */
export async function seedPermanentCollections(prisma: PrismaClient, dry = false) {
  console.log(`🏛  Seeding permanent collections${dry ? ' (dry run)' : ''}\n`)

  const file = path.resolve(__dirname, '../data/permanent-collections.json')
  const { collections } = JSON.parse(fs.readFileSync(file, 'utf8')) as { collections: CollectionSeed[] }

  // Curated collections are Milan-only for now; when Rome opens this becomes a
  // per-city file.
  const city = dry
    ? await prisma.city.findFirst({ where: { slug: 'milan' } })
    : await ensureMilanCity(prisma)
  if (!city) { console.log('  would create city  Milan (dry run stops here: no venues to match yet)'); return }

  const artForms = await prisma.artForm.findMany({ select: { id: true, slug: true } })
  const artFormId = new Map(artForms.map((a) => [a.slug, a.id]))

  let created = 0, updated = 0
  const unmatchedVenues: string[] = []
  const unknownForms = new Set<string>()

  for (const c of collections) {
    // A venue only exists once an exhibition has landed on it, so several
    // museums we curate collections for are absent. The scraper's allowlist
    // already holds their address and kind, so create from that rather than
    // skipping — but never invent a venue we have no address for, which is the
    // rule the whole venue-resolution effort established.
    let venue = await prisma.venue.findFirst({
      where: { name: { equals: c.venue, mode: 'insensitive' } },
    })

    if (!venue) {
      const known = MILAN_VENUES.find(
        (v) => normalizeForMatch(v.name) === normalizeForMatch(c.venue),
      )
      if (!known) { unmatchedVenues.push(c.venue); continue }

      const coords = dry ? null : await geocodeVenue(known)
      if (!dry && !coords) {
        // No coordinates means no honest pin. Record it rather than placing one.
        unmatchedVenues.push(`${c.venue} (geocoding failed)`)
        continue
      }
      if (dry) { console.log(`  would create venue  ${known.name}`); }
      else {
        venue = await prisma.venue.create({
          data: {
            name: known.name, address: known.address,
            lat: coords!.lat, lng: coords!.lng,
            kind: known.type,
            // `type` is the deprecated enum, still NOT NULL until it is dropped.
            type: VenueType.OTHER,
            isPlaceholder: false, cityId: city.id,
          },
        })
        console.log(`  + venue  ${known.name}`)
      }
      if (dry) continue
    } else if (venue.isPlaceholder && !dry) {
      // Listed but not on the map: its location failed before, or the nightly
      // location check took it down. Try again from the curated address.
      const known = MILAN_VENUES.find(
        (v) => normalizeForMatch(v.name) === normalizeForMatch(c.venue),
      )
      const coords = known && await geocodeVenue(known)
      if (coords) {
        venue = await prisma.venue.update({
          where: { id: venue.id },
          data:  { address: known.address, lat: coords.lat, lng: coords.lng, isPlaceholder: false },
        })
        console.log(`  ✓ located  ${known.name}`)
      }
    }

    const data = {
      title:       c.title,
      description: c.description,
      run:         'PERMANENT' as const,
      format:      'EXHIBITION' as const,
      // A permanent run has no dates at all — the CHECK constraint enforces it.
      startsOn:    null,
      endsOn:      null,
      admission:   c.admission as Admission,
      priceCents:  c.priceCents ?? null,
      venueId:     venue!.id,
      sourceName:  CURATED_SOURCE,
      lastSeenAt:  new Date(),
      missedRuns:  0,
    }

    const existing = await prisma.exhibition.findFirst({
      where: { venueId: venue!.id, title: { equals: c.title, mode: 'insensitive' } },
    })

    if (dry) {
      console.log(`  ${existing ? 'update' : 'create'}  ${c.venue} → ${c.title.slice(0, 46)}`)
      existing ? updated++ : created++
      continue
    }

    const row = existing
      // A collection hidden on purpose stays hidden, though it is still in the file.
      ? await prisma.exhibition.update({
          where: { id: existing.id },
          data:  existing.hiddenAt ? data : { ...data, withdrawnAt: null },
        })
      : await prisma.exhibition.create({ data })

    existing ? updated++ : created++

    // Tag media from the curated list rather than inferring them: a permanent
    // collection's media are known facts, not a guess from prose. The list's
    // order is the rank, so its first entry colours the pin.
    for (const slug of c.artForms) if (!artFormId.has(slug)) unknownForms.add(slug)
    await setArtForms(prisma, row.id, c.artForms, artFormId)

    console.log(`  ${existing ? '~' : '+'} ${c.venue.padEnd(34)} ${c.title.slice(0, 42)}`)
  }

  console.log('\n─────────────────────────────────────────')
  console.log(`  Created : ${created}`)
  console.log(`  Updated : ${updated}`)
  if (unmatchedVenues.length) {
    console.log(`\n  ⚠ ${unmatchedVenues.length} venue(s) not in the database — skipped:`)
    unmatchedVenues.forEach((v) => console.log(`      ${v}`))
    console.log('    They appear once a scrape creates them, or add them by hand.')
  }
  if (unknownForms.size) {
    console.log(`\n  ⚠ unknown art form slug(s): ${[...unknownForms].join(', ')}`)
  }
  console.log('─────────────────────────────────────────')
}

// Run directly (`npm run db:seed-permanent`), not when imported by the seed.
if (require.main === module) {
  const prisma = new PrismaClient()
  seedPermanentCollections(prisma, process.argv.includes('--dry'))
    .catch((err) => { console.error('Fatal error:', err); process.exitCode = 1 })
    .finally(() => prisma.$disconnect())
}
