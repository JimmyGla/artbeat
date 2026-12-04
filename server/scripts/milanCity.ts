import type { PrismaClient } from '@prisma/client'

/** Map centre for Milan, and the fallback pin for a venue we cannot geocode. */
export const MILAN_LAT = 45.4654
export const MILAN_LNG = 9.1859

/**
 * The Milan city row, created if missing. Never changes an existing row, so it
 * is safe to run against any database, production included.
 */
export function ensureMilanCity(prisma: PrismaClient) {
  return prisma.city.upsert({
    where: { slug: 'milan' },
    update: {},
    create: { name: 'Milan', slug: 'milan', country: 'Italy', lat: MILAN_LAT, lng: MILAN_LNG, isActive: true },
  })
}
