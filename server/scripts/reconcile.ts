/**
 * Post-scrape reconciliation: takedowns, duplicates, openings.
 *
 * Three jobs that all need the whole picture, so they run after a scrape rather
 * than inside it:
 *
 *   1. Takedown detection, gated on source health. An exhibition missing from a
 *      *working* source was probably pulled. One missing because the source
 *      returned zero links proves nothing — that is a scraper failure wearing
 *      the same shape. Only the first counts, and only after several runs.
 *      A withdrawn show its source lists again is restored, unless a person
 *      hid it (`hiddenAt`).
 *
 *   2. Cross-source duplicates. Identity is `sourceUrl`, so the same show
 *      listed on arte.it *and* the museum's own site becomes two rows. Merge on
 *      title + venue + overlapping dates, keeping the venue's own page as
 *      canonical because its data is better than an aggregator's.
 *
 *   3. Opening → exhibition links. `parentId` exists and nothing ever set it,
 *      so a vernissage floats free of the show it opens.
 *
 * Run with `npm run db:reconcile`. `--dry` previews. Reads the health report
 * the scraper writes to logs/last-run-sources.json.
 */

import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'
import * as fs from 'fs'
import { clusterShows } from './dedupe'
import { absenceCounts, shouldRestore, type SourceHealth } from './takedowns'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const prisma = new PrismaClient()
const DRY = process.argv.includes('--dry')

/** Misses required before we believe a show is really gone. */
const MISSES_BEFORE_WITHDRAWN = 3

const HEALTH_FILE = path.resolve(__dirname, '../logs/last-run-sources.json')

function readHealth(): SourceHealth[] | null {
  try {
    return JSON.parse(fs.readFileSync(HEALTH_FILE, 'utf8')) as SourceHealth[]
  } catch {
    return null
  }
}

// ─── 1. Takedowns ─────────────────────────────────────────────────────────────

/** Runs before mergeDuplicates, so a restored row is merged with any twin it has. */
async function restoreWithdrawn(health: SourceHealth[]) {
  console.log(`\n── Restored`)

  const rows = await prisma.exhibition.findMany({
    where:  { withdrawnAt: { not: null } },
    select: { id: true, title: true, sourceName: true, lastSeenAt: true, withdrawnAt: true, hiddenAt: true },
  })
  const back = rows.filter((r) => shouldRestore(r, health))

  for (const r of back) {
    if (!DRY) await prisma.exhibition.update({ where: { id: r.id }, data: { withdrawnAt: null, missedRuns: 0 } })
    console.log(`   ↩ listed again by ${r.sourceName}: ${r.title.slice(0, 52)}`)
  }
  console.log(`   restored ${back.length} of ${rows.length} withdrawn`)
}

async function detectTakedowns(health: SourceHealth[]) {
  const healthy = health.filter(absenceCounts).map((h) => h.label)
  const skipped = health.filter((h) => !absenceCounts(h))
    .map((h) => `${h.label}${h.capped ? ' (listing truncated)' : ' (no events)'}`)

  console.log(`\n── Takedowns`)
  console.log(`   healthy sources : ${healthy.join(', ') || '(none)'}`)
  if (skipped.length) {
    console.log(`   ignored — absence proves nothing: ${skipped.join(', ')}`)
  }
  if (!healthy.length) {
    console.log('   no healthy source this run; skipping entirely')
    return { flagged: 0, withdrawn: 0, recovered: 0 }
  }

  const ranAt = new Date(health[0]?.ranAt ?? Date.now())

  // Rows from a healthy source that this run did not touch.
  const stale = await prisma.exhibition.findMany({
    where: {
      sourceName: { in: healthy },
      withdrawnAt: null,
      run: 'TEMPORARY',                       // curated permanents never expire
      OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: ranAt } }],
    },
    select: { id: true, title: true, missedRuns: true, sourceName: true },
  })

  let flagged = 0, withdrawn = 0
  for (const e of stale) {
    const misses = e.missedRuns + 1
    const gone = misses >= MISSES_BEFORE_WITHDRAWN

    if (!DRY) {
      await prisma.exhibition.update({
        where: { id: e.id },
        data: { missedRuns: misses, ...(gone ? { withdrawnAt: new Date() } : {}) },
      })
    }
    if (gone) { withdrawn++; console.log(`   ✗ withdrawn (${misses} misses) ${e.title.slice(0, 52)}`) }
    else      { flagged++ }
  }

  // Anything seen again resets — a source hiccup should not accumulate toward
  // a takedown.
  const recovered = DRY ? 0 : (await prisma.exhibition.updateMany({
    where: { sourceName: { in: healthy }, lastSeenAt: { gte: ranAt }, missedRuns: { gt: 0 } },
    data:  { missedRuns: 0 },
  })).count

  console.log(`   flagged ${flagged}, withdrawn ${withdrawn}, counters reset ${recovered}`)
  return { flagged, withdrawn, recovered }
}

// ─── 2. Cross-source duplicates ───────────────────────────────────────────────

async function mergeDuplicates() {
  console.log(`\n── Duplicates`)

  const rows = await prisma.exhibition.findMany({
    where: { withdrawnAt: null },
    select: {
      id: true, title: true, venueId: true, run: true, startsOn: true, endsOn: true,
      sourceName: true, description: true, imageUrl: true, priceCents: true,
      admission: true, ticketUrl: true, createdAt: true, updatedAt: true,
    },
    orderBy: { createdAt: 'asc' },
  })

  // Group by venue first — only same-venue shows can be the same show — then
  // cluster within it by title and run (dedupe.ts: sameShow). Runs must
  // coincide, because a venue can repeat a title.
  const byVenue = new Map<string, typeof rows>()
  for (const r of rows) byVenue.set(r.venueId, [...(byVenue.get(r.venueId) ?? []), r])

  let merged = 0
  for (const venueRows of byVenue.values()) {
    if (venueRows.length < 2) continue

    for (const cluster of clusterShows(venueRows)) {
      if (cluster.length < 2) continue

      // The venue's own site beats an aggregator: better prose, better prices.
      // Preference order: hand-curated, then the venue's own site, then an
      // aggregator — in increasing order of how much the data was second-hand.
      const rank = (src: string | null) =>
        src === 'curated' ? 0 : (!src || /arte\.it|milanotoday/.test(src)) ? 2 : 1
      // Tie-break on recency: when two rows come from the same kind of source,
      // the one written most recently reflects current truth. That matters for
      // curated rows, where a corrected seed entry must beat the stale one it
      // replaces rather than losing to it on creation order.
      const canonical = [...cluster].sort((a, b) =>
        rank(a.sourceName) - rank(b.sourceName) ||
        b.updatedAt.getTime() - a.updatedAt.getTime(),
      )[0]
      const losers = cluster.filter((c) => c.id !== canonical.id)

      console.log(`   merge ${cluster.length} → "${canonical.title.slice(0, 44)}" (keep ${canonical.sourceName ?? 'curated'})`)
      if (DRY) { merged += losers.length; continue }

      // Fill gaps in the canonical row from the ones being dropped rather than
      // discarding their better fields.
      const fill = {
        // The venue's own row wins but may know only the closing date; keep the
        // start an aggregator found rather than dropping it with the duplicate.
        ...(!canonical.startsOn    ? { startsOn:    losers.find((l) => l.startsOn)?.startsOn }       : {}),
        ...(!canonical.endsOn      ? { endsOn:      losers.find((l) => l.endsOn)?.endsOn }           : {}),
        ...(!canonical.description ? { description: losers.find((l) => l.description)?.description } : {}),
        ...(!canonical.imageUrl    ? { imageUrl:    losers.find((l) => l.imageUrl)?.imageUrl }       : {}),
        ...(!canonical.ticketUrl   ? { ticketUrl:   losers.find((l) => l.ticketUrl)?.ticketUrl }     : {}),
        ...(canonical.admission === 'UNKNOWN'
              ? (() => { const l = losers.find((x) => x.admission !== 'UNKNOWN')
                         return l ? { admission: l.admission, priceCents: l.priceCents } : {} })()
              : {}),
      }
      if (Object.keys(fill).length) {
        await prisma.exhibition.update({ where: { id: canonical.id }, data: fill })
      }

      // Move saves across before deleting, or a user silently loses a bookmark.
      for (const l of losers) {
        await prisma.bookmark.updateMany({ where: { exhibitionId: l.id }, data: { exhibitionId: canonical.id } })
          .catch(() => {/* unique clash means the user already has the canonical one */})
        await prisma.bookmark.deleteMany({ where: { exhibitionId: l.id } })
        await prisma.favorite.deleteMany({ where: { exhibitionId: l.id } })
        await prisma.exhibitionArtForm.deleteMany({ where: { exhibitionId: l.id } })
        await prisma.exhibition.delete({ where: { id: l.id } })
        merged++
      }
    }
  }

  console.log(`   merged ${merged} duplicate row(s)`)
  return merged
}

// ─── 3. Link openings to their exhibition ─────────────────────────────────────

async function linkOpenings() {
  console.log(`\n── Openings`)

  const openings = await prisma.exhibition.findMany({
    where: { format: 'OPENING', parentId: null, withdrawnAt: null },
    select: { id: true, title: true, venueId: true, startsOn: true },
  })

  let linked = 0
  for (const o of openings) {
    if (!o.startsOn) continue

    // A vernissage happens on, or just before, the day the show opens.
    const from = new Date(o.startsOn); from.setUTCDate(from.getUTCDate() - 1)
    const to   = new Date(o.startsOn); to.setUTCDate(to.getUTCDate() + 1)

    const parent = await prisma.exhibition.findFirst({
      where: {
        venueId: o.venueId,
        format: 'EXHIBITION',
        run: 'TEMPORARY',
        startsOn: { gte: from, lte: to },
        id: { not: o.id },
      },
      orderBy: { startsOn: 'asc' },
    })
    if (!parent) continue

    if (!DRY) await prisma.exhibition.update({ where: { id: o.id }, data: { parentId: parent.id } })
    console.log(`   ${o.title.slice(0, 38)} → ${parent.title.slice(0, 38)}`)
    linked++
  }

  console.log(`   linked ${linked} of ${openings.length} unlinked opening(s)`)
  return linked
}

async function main() {
  console.log(`🔁 Reconciling${DRY ? ' (dry run)' : ''}`)

  const health = readHealth()
  if (!health) {
    console.log('\n── Takedowns')
    console.log('   no source-health report found — skipping takedown detection.')
    console.log('   (the scraper writes logs/last-run-sources.json; run it first)')
  } else {
    await detectTakedowns(health)
    await restoreWithdrawn(health)
  }

  await mergeDuplicates()
  await linkOpenings()

  console.log('\n─────────────────────────────────────────')
  console.log(DRY ? '  dry run — nothing written' : '  reconciliation complete')
  console.log('─────────────────────────────────────────')
}

main()
  .catch((err) => { console.error('Fatal error:', err); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
