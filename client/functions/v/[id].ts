// GET /v/:id — a shared venue. See functions/_lib/sharePage.ts.
import { sharePage, type ShareEnv } from '../_lib/sharePage'

export const onRequestGet: PagesFunction<ShareEnv, 'id'> =
  (ctx) => sharePage('venue', ctx)
