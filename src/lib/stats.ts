import type { Meta, RawName, RawSeries, Sex, Shard } from './data'

export type Kind =
  | 'extinct'
  | 'rare'
  | 'comeback'
  | 'timeless'
  | 'silent'
  | 'boomer'
  | 'genx'
  | 'millennial'
  | 'genz'
  | 'alpha'

export type Trend = 'rising' | 'fading' | 'steady' | 'dormant'

export interface NameStats {
  name: string
  first: number
  last: number
  refYear: number
  /** births per year, both sexes, index 0 = meta.first */
  births: number[]
  /** estimated people still alive today, by birth year */
  living: number[]
  born: Record<Sex, number>
  alive: Record<Sex, number>
  totalBorn: number
  totalAlive: number
  /** share of women among the living (among everyone born if nobody is left) */
  femaleShare: number
  medianAge: number | null
  youngAge: number | null
  oldAge: number | null
  peakYear: number
  peakCount: number
  /** "1 in N" babies of peakSex (or of all babies when peakSex is null) */
  peakOneIn: number
  peakSex: Sex | null
  firstSeen: number
  latestCount: number
  trend: Trend
  kind: Kind
}

export function expand(raw: RawSeries | undefined, meta: Meta): number[] {
  const out = new Array<number>(meta.last - meta.first + 1).fill(0)
  if (!raw) return out
  const start = raw[0] - meta.first
  for (let i = 1; i < raw.length; i++) out[start + i - 1] = raw[i]
  return out
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

function smooth(xs: number[], radius = 2): number[] {
  return xs.map((_, i) => {
    const lo = Math.max(0, i - radius)
    const hi = Math.min(xs.length - 1, i + radius)
    let acc = 0
    for (let j = lo; j <= hi; j++) acc += xs[j]
    return acc / (hi - lo + 1)
  })
}

/** A name that was common long ago, nearly vanished, and is common again. */
function isComeback(births: number[], first: number): boolean {
  const s = smooth(births)
  const year = (i: number) => first + i
  let early = -1
  let late = -1
  for (let i = 0; i < s.length; i++) {
    if (year(i) <= 1950 && (early < 0 || s[i] > s[early])) early = i
    if (year(i) >= 1995 && (late < 0 || s[i] > s[late])) late = i
  }
  if (early < 0 || late < 0 || late - early < 30) return false
  let trough = Infinity
  for (let i = early + 1; i < late; i++) trough = Math.min(trough, s[i])
  const floor = Math.max(trough, 1)
  return s[early] >= 400 && s[late] >= 400 && s[early] >= 3 * floor && s[late] >= 3 * floor
}

export function computeStats(name: string, raw: RawName, meta: Meta): NameStats {
  const span = meta.last - meta.first + 1
  const f = expand(raw.F, meta)
  const m = expand(raw.M, meta)
  const births = f.map((v, i) => v + m[i])
  const living = new Array<number>(span).fill(0)
  const born = { F: sum(f), M: sum(m) }
  const alive = { F: 0, M: 0 }

  for (let i = 0; i < span; i++) {
    const age = meta.refYear - (meta.first + i)
    const lf = f[i] * (meta.life.F[age] ?? 0)
    const lm = m[i] * (meta.life.M[age] ?? 0)
    alive.F += lf
    alive.M += lm
    living[i] = lf + lm
  }
  const totalBorn = born.F + born.M
  const totalAlive = alive.F + alive.M

  // Age below which a given share of the living fall, walking from the youngest.
  const ageAt = (share: number): number | null => {
    if (totalAlive < 5) return null
    let acc = 0
    for (let i = span - 1; i >= 0; i--) {
      acc += living[i]
      if (acc >= totalAlive * share) return meta.refYear - (meta.first + i)
    }
    return null
  }
  const medianAge = ageAt(0.5)
  const youngAge = ageAt(0.25)
  const oldAge = ageAt(0.75)

  let peak = 0
  for (let i = 1; i < span; i++) if (births[i] > births[peak]) peak = i
  const dominant: Sex = f[peak] >= m[peak] ? 'F' : 'M'
  const dominantCount = dominant === 'F' ? f[peak] : m[peak]
  const oneSided = dominantCount / births[peak] >= 0.85
  const peakSex = oneSided ? dominant : null
  const peakOneIn = oneSided
    ? meta.totals[dominant][peak] / dominantCount
    : (meta.totals.F[peak] + meta.totals.M[peak]) / births[peak]

  const recent = sum(births.slice(-5)) / 5
  const prior = sum(births.slice(-10, -5)) / 5
  let trend: Trend = 'steady'
  if (recent < 1) trend = 'dormant'
  else if (prior === 0 || recent / prior > 1.25) trend = 'rising'
  else if (recent / prior < 0.8) trend = 'fading'

  let kind: Kind
  if (medianAge === null) kind = 'extinct'
  else if (totalBorn < 2000) kind = 'rare'
  else if (isComeback(births, meta.first)) kind = 'comeback'
  else if (totalBorn >= 100_000 && (oldAge ?? 0) - (youngAge ?? 0) >= 36) kind = 'timeless'
  else {
    const birthYear = meta.refYear - medianAge
    kind =
      birthYear >= 2013 ? 'alpha'
      : birthYear >= 1997 ? 'genz'
      : birthYear >= 1981 ? 'millennial'
      : birthYear >= 1965 ? 'genx'
      : birthYear >= 1946 ? 'boomer'
      : 'silent'
  }

  return {
    name,
    first: meta.first,
    last: meta.last,
    refYear: meta.refYear,
    births,
    living,
    born,
    alive,
    totalBorn,
    totalAlive,
    femaleShare: totalAlive >= 5 ? alive.F / totalAlive : born.F / totalBorn,
    medianAge,
    youngAge,
    oldAge,
    peakYear: meta.first + peak,
    peakCount: births[peak],
    peakOneIn,
    peakSex,
    firstSeen: meta.first + births.findIndex((v) => v > 0),
    latestCount: births[span - 1],
    trend,
    kind,
  }
}

/** Most-used names in a shard that start with the given letters. */
export function suggest(shard: Shard, typed: string, limit = 6): string[] {
  const names = Object.keys(shard)
  for (let len = typed.length; len >= 2; len--) {
    const prefix = typed.slice(0, len)
    const hits = names.filter((n) => n.startsWith(prefix) && n !== typed)
    if (hits.length) {
      const total = (n: string) =>
        sum((shard[n].F ?? []).slice(1)) + sum((shard[n].M ?? []).slice(1))
      return hits
        .map((n) => [n, total(n)] as const)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([n]) => n)
    }
  }
  return []
}
