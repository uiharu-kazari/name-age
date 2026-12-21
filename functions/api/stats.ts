// GET /api/stats — public, aggregated usage numbers and the most recent names
// looked up. Only counts; no visitor ids leave the database, and only common
// names are listed, so an unusual name can never point at a visitor.
// Visits tagged ?src=selftest are the builder's own test runs and are left out.
import { COMMON } from '../_common'

interface Env {
  DB: {
    prepare(sql: string): {
      first<T>(): Promise<T | null>
      all<T>(): Promise<{ results: T[] }>
    }
  }
}

export const onRequestGet = async ({ env }: { env: Env }) => {
  const [totals, sources, recent] = await Promise.all([
    env.DB.prepare(
      `SELECT
         COUNT(CASE WHEN type = 'lookup' THEN 1 END) AS lookups,
         COUNT(DISTINCT visitor) AS visitors,
         COUNT(DISTINCT CASE WHEN type = 'lookup' THEN visitor END) AS active,
         COUNT(DISTINCT CASE WHEN type = 'lookup' THEN name END) AS names
       FROM events WHERE src != 'selftest'`,
    ).first<{ lookups: number; visitors: number; active: number; names: number }>(),
    env.DB.prepare(
      `SELECT src, COUNT(DISTINCT visitor) AS visitors,
              COUNT(CASE WHEN type = 'lookup' THEN 1 END) AS lookups
       FROM events WHERE src != 'selftest' GROUP BY src ORDER BY visitors DESC LIMIT 20`,
    ).all<{ src: string; visitors: number; lookups: number }>(),
    env.DB.prepare(
      `SELECT name, MAX(id) AS latest FROM events
       WHERE type = 'lookup' AND name IS NOT NULL AND src != 'selftest'
       GROUP BY name ORDER BY latest DESC LIMIT 80`,
    ).all<{ name: string }>(),
  ])
  return new Response(
    JSON.stringify({
      ...(totals ?? { lookups: 0, visitors: 0, active: 0, names: 0 }),
      sources: sources.results,
      recent: recent.results
        .map((r) => r.name)
        .filter((name) => COMMON.has(name))
        .slice(0, 14),
    }),
    { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=15' } },
  )
}
