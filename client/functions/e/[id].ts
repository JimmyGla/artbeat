// GET /e/:id — a shared show. See functions/_lib/sharePage.ts.
import { sharePage, type ShareEnv } from '../_lib/sharePage'

export const onRequestGet: PagesFunction<ShareEnv, 'id'> =
  (ctx) => sharePage('exhibition', ctx)
