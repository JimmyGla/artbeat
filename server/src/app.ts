import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { prisma } from './lib/prisma'
import router from './router'

// ─── App ─────────────────────────────────────────────────────────────────────
// Built here, started in index.ts — so tests can use the app without a port.

const app = express()

// ─── Middleware ───────────────────────────────────────────────────────────────

/**
 * CLIENT_URL is the web app's origin, or several separated by commas
 * (e.g. the Pages URL plus a custom domain later). Trailing slashes are
 * dropped: browsers send `https://x.pages.dev`, never `https://x.pages.dev/`.
 */
export function parseClientOrigins(value: string | undefined): string[] {
  const origins = (value ?? '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
  return origins.length ? origins : ['http://localhost:5173']
}

const ALLOWED_ORIGINS = new Set([
  ...parseClientOrigins(process.env.CLIENT_URL),
  'capacitor://localhost', // iOS native
  'http://localhost',      // Android native (http scheme)
  'https://localhost',     // Android native (https scheme via androidScheme)
])

app.use(
  cors({
    origin: (origin, cb) => {
      // No origin = curl / server-to-server / some native clients
      if (!origin || ALLOWED_ORIGINS.has(origin)) cb(null, true)
      else cb(new Error(`CORS: ${origin} not allowed`))
    },
    credentials:    true,
    methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * Liveness — is the process up?  Must not touch the database: a hosting
 * platform restarts containers that fail this, and killing the API because
 * Postgres blipped turns a brief outage into a restart loop.
 *
 * `commit` is the deployed git SHA (Render sets RENDER_GIT_COMMIT; elsewhere
 * set GIT_COMMIT). The deploy workflow polls it to know the new code is live.
 */
const COMMIT = process.env.RENDER_GIT_COMMIT ?? process.env.GIT_COMMIT ?? 'unknown'

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', commit: COMMIT })
})

/**
 * Readiness — can this instance actually serve traffic?  Checks the database,
 * so it belongs behind a load balancer's readiness probe (and is what to curl
 * after a deploy to confirm DATABASE_URL is right).
 */
app.get('/ready', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ready', database: 'up' })
  } catch (err) {
    console.error('Readiness check failed:', err)
    res.status(503).json({ status: 'not ready', database: 'down' })
  }
})

app.use('/api', router)

// ─── 404 handler ─────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found', status: 404 })
})

// ─── Global error handler ─────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error', status: 500 })
})

export default app
