/**
 * Write a show's art forms, main one first.
 *
 * Replaces rather than adds. Adding only ever grew the set, so an early guess
 * from a junk description could never be corrected, and with several tags the
 * pin colour was whichever came back first. Every tag is machine-made or
 * curated in data/permanent-collections.json; nothing edits them by hand.
 */

import type { PrismaClient } from '@prisma/client'

/**
 * Set the show's art forms to `slugs`, in order (rank 0 = main medium).
 *
 * An empty list changes nothing: "no evidence this run" is not evidence the
 * old tags were wrong. Unknown slugs are skipped. Returns whether it wrote.
 */
export async function setArtForms(
  prisma: PrismaClient,
  exhibitionId: string,
  slugs: string[],
  idBySlug: Map<string, string>,
): Promise<boolean> {
  const data = slugs
    .map((slug) => idBySlug.get(slug))
    .filter((id): id is string => Boolean(id))
    .map((artFormId, rank) => ({ exhibitionId, artFormId, rank }))
  if (!data.length) return false

  await prisma.$transaction([
    prisma.exhibitionArtForm.deleteMany({ where: { exhibitionId } }),
    prisma.exhibitionArtForm.createMany({ data }),
  ])
  return true
}
