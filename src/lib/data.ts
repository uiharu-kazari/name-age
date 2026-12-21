export type Sex = 'F' | 'M'

/** Births per year for one sex: [firstYear, count, count, ...] */
export type RawSeries = number[]
export type RawName = Partial<Record<Sex, RawSeries>>
export type Shard = Record<string, RawName>

export interface Meta {
  first: number
  last: number
  refYear: number
  names: number
  totals: Record<Sex, number[]>
  life: { label: string; source: string } & Record<Sex, number[]>
}

/** [name, births that year, typical age today, peak year] */
export type YearEntry = [string, number, number | null, number]
export type YearList = Record<Sex, YearEntry[]>

export class NotFoundError extends Error {}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`/data/${path}`)
  const type = res.headers.get('content-type') ?? ''
  if (res.status === 404 || (res.ok && !type.includes('json'))) throw new NotFoundError(path)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`)
  return res.json() as Promise<T>
}

export const fetchMeta = () => getJson<Meta>('meta.json')

export async function fetchShard(key: string): Promise<Shard> {
  try {
    return await getJson<Shard>(`n/${key}.json`)
  } catch (err) {
    if (err instanceof NotFoundError) return {}
    throw err
  }
}

export const fetchYear = (year: number) => getJson<YearList>(`y/${year}.json`)

/** The best-known names and how old each sounds, for the game. */
export const fetchGame = async () => (await getJson<{ names: [string, number][] }>('game.json')).names

/** "  linda smith" -> "Linda". SSA records hold letters only, first letter capitalised. */
export function cleanName(input: string): string {
  const first = input.trim().split(/[\s,./]+/)[0] ?? ''
  const letters = first.replace(/[^a-zA-Z]/g, '').slice(0, 15)
  if (!letters) return ''
  return letters[0].toUpperCase() + letters.slice(1).toLowerCase()
}

export const shardKey = (name: string) => name.slice(0, 2).toLowerCase()

export const hasNonLatin = (input: string) => /[^\u0000-\u024f]/.test(input)
