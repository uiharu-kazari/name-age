// GET /api/impression?name=Karen&lang=en
// A short "how does this name land with Americans" note, written by an open
// model on Nebius Token Factory and grounded in the name's real statistics.
// Each name+language is generated once, stored in D1, and reused.
import { cleanName, type Meta, type Shard } from '../../src/lib/data'
import { computeStats } from '../../src/lib/stats'

const NEBIUS_URL = 'https://api.tokenfactory.nebius.com/v1/chat/completions'
const MODEL = 'deepseek-ai/DeepSeek-V4.1-Flash-1017-fast'
const DAILY_LIMIT = 1500 // new generations per UTC day, to cap spend

interface Env {
  DB: {
    prepare(sql: string): {
      bind(...values: unknown[]): {
        first<T>(): Promise<T | null>
        run(): Promise<unknown>
      }
    }
  }
  ASSETS: { fetch(input: string | URL): Promise<Response> }
  NEBIUS_API_KEY: string
}

const SYSTEM = (language: string) => `You are a native speaker of American English helping someone judge a first name. You are given real statistics about the name. Describe how the name lands with Americans today.

Rules:
- 2 or 3 sentences, at most 55 words (at most 100 characters if writing in Chinese).
- Give the mental picture the name creates (age, vibe). Then, only if one genuinely exists and is widely known, mention one association or caution a non-native speaker should know: a stereotype, a slang meaning, a famous character. If there is none, do not invent one.
- If the name is rare or absent in the US records it may be common in another country or language. If you are confident where it comes from, say so in one clause, and say how Americans are likely to read or pronounce it. If you do not recognise it as a name, say that plainly instead of guessing.
- Use the age you were given; do not quote other numbers. Never invent statistics or real people.
- Plain, warm and honest. No flattery, no lists, no emoji, no quotation marks around the answer.
- Write in ${language}.`

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache },
  })

export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const url = new URL(request.url)
  const name = cleanName(url.searchParams.get('name') ?? '')
  const lang = url.searchParams.get('lang') === 'zh' ? 'zh' : 'en'
  if (name.length < 2) return json({ error: 'bad_name' }, 400)

  const saved = await env.DB.prepare(
    'SELECT text, model, ms, tokens_in, tokens_out FROM impressions WHERE name = ? AND lang = ?',
  )
    .bind(name, lang)
    .first<{ text: string; model: string; ms: number; tokens_in: number; tokens_out: number }>()
  if (saved) {
    return json(
      { name, lang, text: saved.text, model: saved.model, ms: saved.ms, tokens: saved.tokens_in + saved.tokens_out, cached: true },
      200,
      'public, max-age=300',
    )
  }

  // The statistics are worked out here, on the server, from the published records.
  const [metaRes, shardRes] = await Promise.all([
    env.ASSETS.fetch(new URL('/data/meta.json', url)),
    env.ASSETS.fetch(new URL(`/data/n/${name.slice(0, 2).toLowerCase()}.json`, url)),
  ])
  if (!metaRes.ok) return json({ error: 'data_unavailable' }, 503)
  const shardIsJson = (shardRes.headers.get('content-type') ?? '').includes('json')
  const record = shardRes.ok && shardIsJson ? ((await shardRes.json()) as Shard)[name] : undefined
  // A name missing from the US records may still be a real name elsewhere, so the
  // model is told exactly that; the input is still letters only, at most 15.
  const stats = record ? computeStats(name, record, (await metaRes.json()) as Meta) : null

  const today = new Date().toISOString().slice(0, 10)
  const used = await env.DB.prepare('SELECT COUNT(*) AS n FROM impressions WHERE created_at >= ?')
    .bind(today)
    .first<{ n: number }>()
  if ((used?.n ?? 0) >= DAILY_LIMIT) return json({ error: 'daily_limit' }, 429)

  let facts: string
  if (stats) {
    const sexes =
      stats.femaleShare >= 0.9 ? 'Almost all women'
      : stats.femaleShare <= 0.1 ? 'Almost all men'
      : `${Math.round(stats.femaleShare * 100)}% women`
    facts = [
      `Name: ${name}.`,
      stats.medianAge === null
        ? 'Hardly anyone alive today carries it.'
        : `Typical age of living US-born bearers: ${stats.medianAge}.`,
      `Peak year: ${stats.peakYear}.`,
      `${sexes}.`,
      `Babies given the name in ${stats.last}: ${stats.latestCount}.`,
      `Ever born in the US with this name: ${stats.totalBorn}.`,
      `First recorded in the US: ${stats.firstSeen}.`,
      `Trend: ${stats.trend}.`,
      `Verdict: ${stats.kind}.`,
    ].join(' ')
  } else {
    facts = `Name: ${name}. It does not appear in US birth records for 1880 to 2025, which list a name only when at least five US babies received it in one year. There is no age to give. It may be a name from another country or language, or an unusual spelling.`
  }

  const started = Date.now()
  let reply: Response
  try {
    reply = await fetch(NEBIUS_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.NEBIUS_API_KEY}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.5,
        max_tokens: 1200,
        reasoning_effort: 'low',
        messages: [
          { role: 'system', content: SYSTEM(lang === 'zh' ? 'Simplified Chinese' : 'English') },
          { role: 'user', content: facts },
        ],
      }),
      signal: AbortSignal.timeout(25_000),
    })
  } catch {
    return json({ error: 'model_timeout' }, 504)
  }
  const ms = Date.now() - started
  if (!reply.ok) return json({ error: 'model_error', status: reply.status }, 502)

  const data = (await reply.json()) as {
    choices?: { message?: { content?: string } }[]
    usage?: { prompt_tokens?: number; completion_tokens?: number }
  }
  const text = (data.choices?.[0]?.message?.content ?? '')
    .trim()
    .replace(/^["“「]+|["”」]+$/g, '')
    .slice(0, 700)
  if (!text) return json({ error: 'empty_reply' }, 502)

  const tokensIn = data.usage?.prompt_tokens ?? 0
  const tokensOut = data.usage?.completion_tokens ?? 0
  await env.DB.prepare(
    'INSERT OR REPLACE INTO impressions (name, lang, text, model, ms, tokens_in, tokens_out, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(name, lang, text, MODEL, ms, tokensIn, tokensOut, new Date().toISOString())
    .run()

  return json({ name, lang, text, model: MODEL, ms, tokens: tokensIn + tokensOut, cached: false })
}
