import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dispatch, workflowFor, WORKFLOW_FOR_CRON } from './index'

const env = { GITHUB_TOKEN: 't0k3n', GITHUB_REPO: 'owner/repo' }

describe('workflowFor', () => {
  it('maps each cron to its workflow', () => {
    expect(workflowFor('*/30 * * * *')).toBe('uptime.yml')
    expect(workflowFor('15 4 * * *')).toBe('refresh-data.yml')
    expect(workflowFor('0 0 * * *')).toBeNull()
  })

  // A cron in wrangler.toml that the code doesn't know would fire and throw
  // every time; one the code knows but wrangler.toml lacks would never fire.
  it('matches the crons in wrangler.toml exactly', () => {
    const toml = readFileSync(fileURLToPath(new URL('../wrangler.toml', import.meta.url)), 'utf8')
    const block = toml.match(/crons\s*=\s*\[([^\]]*)\]/)
    expect(block).not.toBeNull()
    const crons = [...block![1].matchAll(/"([^"]+)"/g)].map((m) => m[1])
    expect(crons.sort()).toEqual(Object.keys(WORKFLOW_FOR_CRON).sort())
  })

  it('only starts workflows that exist and accept workflow_dispatch', () => {
    for (const file of Object.values(WORKFLOW_FOR_CRON)) {
      const path = fileURLToPath(new URL(`../../../.github/workflows/${file}`, import.meta.url))
      expect(readFileSync(path, 'utf8')).toMatch(/^\s*workflow_dispatch:/m)
    }
  })
})

describe('dispatch', () => {
  it('POSTs a workflow_dispatch on main with the token', async () => {
    const calls: [string, RequestInit][] = []
    const fake = (async (url: string, init: RequestInit) => {
      calls.push([url, init])
      return new Response(null, { status: 204 })
    }) as unknown as typeof fetch

    await dispatch(env, 'uptime.yml', fake)

    expect(calls).toHaveLength(1)
    const [url, init] = calls[0]
    expect(url).toBe('https://api.github.com/repos/owner/repo/actions/workflows/uptime.yml/dispatches')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual({ ref: 'main' })
    const headers = init.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer t0k3n')
    expect(headers['User-Agent']).toBeTruthy()
  })

  it('throws when GitHub refuses, so the cron run shows as failed', async () => {
    const fake = (async () => new Response('Bad credentials', { status: 401 })) as unknown as typeof fetch
    await expect(dispatch(env, 'uptime.yml', fake)).rejects.toThrow(/HTTP 401.*Bad credentials/)
  })
})
