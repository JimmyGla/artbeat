import { describe, it, expect, vi, afterEach } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { seedPermanentCollections } from '../seedPermanent'

afterEach(() => { vi.restoreAllMocks() })

/** Every venue and collection already exists; returns what the seed writes to the rows. */
async function seedOver(hiddenAt: Date | null) {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  const update = vi.fn(async (_args: { data: Record<string, unknown> }) => ({ id: 'e' }))
  await seedPermanentCollections({
    city:       { upsert: async () => ({ id: 'milan' }) },
    artForm:    { findMany: async () => [] },
    venue:      { findFirst: async () => ({ id: 'v', isPlaceholder: false }) },
    exhibition: { findFirst: async () => ({ id: 'e', hiddenAt }), update },
    exhibitionArtForm: { deleteMany: async () => ({}), createMany: async () => ({}) },
    $transaction: async (ops: unknown) => ops,
  } as unknown as PrismaClient)
  expect(update).toHaveBeenCalled()
  return update.mock.calls.map(([{ data }]) => data)
}

describe('seedPermanentCollections', () => {
  it('shows a withdrawn collection again, because the curated list says it is on', async () => {
    for (const data of await seedOver(null)) expect(data).toMatchObject({ withdrawnAt: null })
  })

  it('leaves a collection hidden on purpose hidden', async () => {
    for (const data of await seedOver(new Date())) expect(data).not.toHaveProperty('withdrawnAt')
  })
})
