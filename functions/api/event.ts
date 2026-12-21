// POST /api/event  — anonymous usage counter.
// Stores a random per-browser id, the event type, the name looked up, the
// interface language, where the visit came from and the country Cloudflare
// reports. It never stores an IP address and sets no cookie.
interface Env {
  DB: { prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } } }
}

const TYPES = new Set(['visit', 'lookup', 'miss', 'share', 'card', 'impression', 'fit', 'pick', 'play', 'score'])

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  let body: Record<string, unknown>
  try {
    body = JSON.parse((await request.text()).slice(0, 600))
  } catch {
    return new Response(null, { status: 400 })
  }
  const type = String(body.type ?? '')
  const visitor = String(body.visitor ?? '')
  if (!TYPES.has(type) || !/^[a-z0-9-]{8,40}$/.test(visitor)) return new Response(null, { status: 400 })

  const name = /^[A-Za-z]{2,15}$/.test(String(body.name ?? '')) ? String(body.name) : null
  const lang = body.lang === 'zh' ? 'zh' : 'en'
  const src = /^[a-z0-9_.-]{1,32}$/.test(String(body.src ?? '')) ? String(body.src) : 'direct'
  const country = (request as unknown as { cf?: { country?: string } }).cf?.country ?? null

  await env.DB.prepare('INSERT INTO events (ts, visitor, type, name, lang, src, country) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), visitor, type, name, lang, src, country)
    .run()
  return new Response(null, { status: 204 })
}
