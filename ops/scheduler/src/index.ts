/**
 * On-time trigger for the two scheduled GitHub workflows.
 *
 * GitHub's own `schedule:` is best-effort, and for this repo it was very late:
 * `uptime.yml` (every 30 min) ran about every 6 hours, and `refresh-data.yml`
 * (04:15 UTC) started around 13:00–15:30. Cloudflare cron triggers fire on
 * time, so this Worker starts the same workflows through `workflow_dispatch`,
 * which GitHub runs straight away. The workflows themselves don't change:
 * checks, alert emails and logs all stay in GitHub Actions.
 *
 * The workflows keep their own `schedule:` as a fallback in case this Worker
 * is down. `refresh-data.yml` skips a scheduled run when one already
 * succeeded in the last 20 hours, so the scrapers never run twice a day.
 */

export interface Env {
  /** Fine-grained GitHub token: this repo only, "Actions: read and write". */
  GITHUB_TOKEN: string
  /** owner/name, from wrangler.toml. */
  GITHUB_REPO: string
}

/** Cron expression (as written in wrangler.toml) → workflow file it starts. */
export const WORKFLOW_FOR_CRON: Record<string, string> = {
  '*/30 * * * *': 'uptime.yml',
  '15 4 * * *': 'refresh-data.yml',
}

export function workflowFor(cron: string): string | null {
  return WORKFLOW_FOR_CRON[cron] ?? null
}

export async function dispatch(
  env: Env,
  workflow: string,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const url = `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/${workflow}/dispatches`
  const res = await fetcher(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      // GitHub rejects requests without a User-Agent.
      'User-Agent': 'artbeat-scheduler',
    },
    body: JSON.stringify({ ref: 'main' }),
  })
  if (res.status !== 204) {
    // Thrown so the run shows as failed in the Worker's Cron Events.
    throw new Error(`dispatch ${workflow} → HTTP ${res.status}: ${await res.text()}`)
  }
}

export default {
  async scheduled(event: ScheduledController, env: Env): Promise<void> {
    const workflow = workflowFor(event.cron)
    if (!workflow) throw new Error(`no workflow for cron "${event.cron}"`)
    await dispatch(env, workflow)
  },

  // No public endpoint: workers.dev is off in wrangler.toml, and anything that
  // still reaches this gets a 404.
  async fetch(): Promise<Response> {
    return new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>
