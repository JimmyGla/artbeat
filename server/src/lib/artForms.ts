/**
 * How every route loads a show's art forms: main one first.
 *
 * The client colours a card and a map pin with the first art form, so the
 * order is part of the response, not a detail. Shared so no route can forget it.
 */
export const ART_FORMS = {
  select:  { artForm: { select: { name: true, slug: true, color: true } } },
  orderBy: { rank: 'asc' },
} as const
