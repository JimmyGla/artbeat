/**
 * Tag shows that have no medium yet, from their stored title and description.
 *
 * Fill-in only. The scraper classifies every show it visits from the source's
 * full text, which is never stored (we keep an excerpt), so re-deriving tags
 * here from the excerpt would overrule a better-informed decision with a
 * worse one. Curated permanent collections are tagged by seedPermanent from
 * data/permanent-collections.json and are skipped.
 *
 * Run with `npm run db:tag-art-forms`. Pass `--dry` to see what it would do.
 */

import { PrismaClient } from '@prisma/client'
import * as dotenv from 'dotenv'
import * as path from 'path'
import { matchArtForms } from './artFormMatcher'
import { setArtForms } from './artFormTags'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const prisma = new PrismaClient()
const DRY = process.argv.includes('--dry')

async function main() {
  console.log(`🎨 Tagging art forms${DRY ? ' (dry run)' : ''}\n`)

  const forms = await prisma.artForm.findMany({ select: { id: true, slug: true } })
  const idBySlug = new Map(forms.map((f) => [f.slug, f.id]))

  if (idBySlug.size === 0) {
    console.error('✗ No art forms seeded. The model_v2 migration inserts them.')
    process.exitCode = 1
    return
  }

  const events = await prisma.exhibition.findMany({
    where: { run: 'TEMPORARY', artForms: { none: {} } },
    select: { id: true, title: true, description: true },
  })

  let tagged = 0
  let added = 0
  const untagged: string[] = []
  const spread = new Map<string, number>()

  for (const e of events) {
    const slugs = matchArtForms(e.title, e.description)

    if (slugs.length === 0) {
      untagged.push(e.title)
      continue
    }

    for (const s of slugs) spread.set(s, (spread.get(s) ?? 0) + 1)

    if (!DRY) await setArtForms(prisma, e.id, slugs, idBySlug)

    tagged++
    added += slugs.length
    console.log(`  ${slugs.join(', ').padEnd(28)} ${e.title.slice(0, 52)}`)
  }

  console.log('\n─────────────────────────────────────────')
  console.log(`  Untagged shows: ${events.length}`)
  console.log(`  Now tagged    : ${tagged}`)
  console.log(`  Tags added    : ${added}`)
  console.log(`  Still untagged: ${untagged.length}`)
  if (spread.size) {
    console.log(`\n  By medium:`)
    for (const [slug, n] of [...spread].sort((a, b) => b[1] - a[1])) {
      console.log(`    ${slug.padEnd(14)} ${n}`)
    }
  }
  console.log('─────────────────────────────────────────')

  if (untagged.length) {
    console.log('\nUntagged events keep their format label and the default pin')
    console.log('colour — an honest fallback. A few examples:')
    untagged.slice(0, 5).forEach((t) => console.log(`  • ${t.slice(0, 66)}`))
    console.log('\nIf a medium is obvious to you but missed here, add a pattern')
    console.log('to ART_FORM_RULES in scripts/artFormMatcher.ts.')
  }
}

main()
  .catch((err) => { console.error('Fatal error:', err); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
