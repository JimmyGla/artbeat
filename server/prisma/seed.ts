/**
 * Seed a fresh database with what the app needs to show something: the Milan
 * city row and the curated permanent collections. Art forms come from the
 * migrations, and current shows come from the scraper (`npm run data:refresh`).
 *
 * Additive and idempotent: it only creates or updates, never deletes, so
 * running it twice, or by mistake against production, is harmless.
 *
 *   npm run prisma:seed     (also run by `prisma migrate reset`)
 */

import { PrismaClient } from '@prisma/client'
import { seedPermanentCollections } from '../scripts/seedPermanent'

const prisma = new PrismaClient()

async function main() {
  await seedPermanentCollections(prisma)
  console.log('\nSeeded. For current shows, run: npm run data:refresh')
}

main()
  .catch((err) => { console.error('Seed failed:', err); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
