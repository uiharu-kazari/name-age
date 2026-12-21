// Anonymous usage counting. A random id lives in this browser's localStorage;
// no cookie is set and the server stores no IP address. Honors Do Not Track.

const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
const optedOut = navigator.doNotTrack === '1'

function visitorId(): string {
  try {
    let id = localStorage.getItem('name-age-visitor')
    if (!id) {
      id = crypto.randomUUID()
      localStorage.setItem('name-age-visitor', id)
    }
    return id
  } catch {
    return `session-${Math.random().toString(36).slice(2, 12)}`
  }
}

/** Where this visit came from: an explicit ?src= tag, else the referring site. */
function source(): string {
  try {
    const saved = sessionStorage.getItem('name-age-src')
    if (saved) return saved
    const param = new URLSearchParams(location.search).get('src')?.toLowerCase()
    let src = 'direct'
    if (param && /^[a-z0-9_.-]{1,32}$/.test(param)) src = param
    else if (document.referrer) {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '')
      if (host && host !== location.hostname) src = host.slice(0, 32)
    }
    sessionStorage.setItem('name-age-src', src)
    return src
  } catch {
    return 'direct'
  }
}

export type EventType =
  | 'visit'
  | 'lookup'
  | 'miss'
  | 'share'
  | 'card'
  | 'impression'
  | 'fit'
  | 'pick'
  | 'play'
  | 'score'

export function track(type: EventType, name?: string, lang?: string): void {
  if (local || optedOut) return
  try {
    const body = JSON.stringify({ type, name, lang, src: source(), visitor: visitorId() })
    if (!navigator.sendBeacon?.('/api/event', body)) {
      void fetch('/api/event', { method: 'POST', body, keepalive: true })
    }
  } catch {
    // counting must never break the page
  }
}

export interface PublicStats {
  lookups: number
  visitors: number
  active: number
  names: number
  recent: string[]
}

export async function fetchStats(): Promise<PublicStats> {
  const res = await fetch('/api/stats')
  if (!res.ok || !(res.headers.get('content-type') ?? '').includes('json')) throw new Error('stats unavailable')
  return res.json() as Promise<PublicStats>
}

export interface ImpressionReply {
  text: string
  model: string
  ms: number
  tokens: number
  cached: boolean
}

export async function fetchImpression(name: string, lang: string): Promise<ImpressionReply> {
  const res = await fetch(`/api/impression?name=${encodeURIComponent(name)}&lang=${lang}`)
  const type = res.headers.get('content-type') ?? ''
  if (!type.includes('json')) throw new Error('unavailable')
  const body = (await res.json()) as ImpressionReply & { error?: string }
  if (!res.ok) throw new Error(body.error ?? 'unavailable')
  return body
}
