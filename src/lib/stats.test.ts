import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cleanName, shardKey, type Meta, type Shard } from './data'
import { computeStats, expand, suggest } from './stats'

/** A ten-year world where everybody survives, so the arithmetic can be checked by hand. */
function tinyMeta(survival = 1): Meta {
  const years = 10
  return {
    first: 2000,
    last: 2009,
    refYear: 2010,
    names: 1,
    totals: { F: new Array(years).fill(1000), M: new Array(years).fill(1000) },
    life: { label: 'test', source: 'test', F: new Array(120).fill(survival), M: new Array(120).fill(survival) },
  }
}

describe('cleanName', () => {
  it('keeps the first word and fixes the capitals', () => {
    expect(cleanName('  linda smith')).toBe('Linda')
    expect(cleanName('jEnNiFer')).toBe('Jennifer')
    expect(cleanName('Mary-Jane')).toBe('Maryjane')
  })

  it('returns nothing when there are no letters', () => {
    expect(cleanName('123')).toBe('')
    expect(cleanName('   ')).toBe('')
    expect(cleanName('李雷')).toBe('')
  })

  it('caps the length at 15 letters', () => {
    expect(cleanName('a'.repeat(40))).toHaveLength(15)
  })

  it('maps a name to its two-letter shard', () => {
    expect(shardKey('Linda')).toBe('li')
  })
})

describe('expand', () => {
  it('places a series at its first year', () => {
    expect(expand([2003, 7, 8], tinyMeta())).toEqual([0, 0, 0, 7, 8, 0, 0, 0, 0, 0])
  })

  it('gives zeros for a missing series', () => {
    expect(expand(undefined, tinyMeta())).toEqual(new Array(10).fill(0))
  })
})

describe('computeStats', () => {
  it('finds the middle person when everyone survives', () => {
    // 100 girls a year for ten years: the middle person was born in 2005, age 5 in 2010
    const s = computeStats('Test', { F: [2000, ...new Array(10).fill(100)] }, tinyMeta())
    expect(s.totalBorn).toBe(1000)
    expect(s.totalAlive).toBe(1000)
    expect(s.medianAge).toBe(5)
    expect(s.youngAge).toBe(3)
    expect(s.oldAge).toBe(8)
    expect(s.femaleShare).toBe(1)
    expect(s.kind).toBe('rare')
  })

  it('weights each birth year by the chance of still being alive', () => {
    const meta = tinyMeta()
    // nobody aged 6 or more is alive, so only the births of 2005–2009 count
    for (let age = 6; age < 120; age++) meta.life.F[age] = 0
    const s = computeStats('Test', { F: [2000, ...new Array(10).fill(100)] }, meta)
    expect(s.totalAlive).toBe(500)
    expect(s.medianAge).toBe(3)
  })

  it('reports a name with nobody left as extinct, with no age', () => {
    const s = computeStats('Test', { M: [2000, 50, 60] }, tinyMeta(0))
    expect(s.medianAge).toBeNull()
    expect(s.kind).toBe('extinct')
  })

  it('reads the peak year and the share of babies at the peak', () => {
    const s = computeStats('Test', { F: [2002, 10, 40, 20] }, tinyMeta())
    expect(s.peakYear).toBe(2003)
    expect(s.peakCount).toBe(40)
    expect(s.peakSex).toBe('F')
    expect(s.peakOneIn).toBe(25)
    expect(s.firstSeen).toBe(2002)
  })
})

describe('suggest', () => {
  it('offers the most common names with the same first letters', () => {
    const shard: Shard = {
      Linda: { F: [2000, 500] },
      Lindsey: { F: [2000, 300] },
      Lina: { F: [2000, 900] },
      Liam: { M: [2000, 50] },
    }
    expect(suggest(shard, 'Lindq')).toEqual(['Linda', 'Lindsey'])
    expect(suggest(shard, 'Lix')).toEqual(['Lina', 'Linda', 'Lindsey', 'Liam'])
  })
})

describe('the published data', () => {
  const meta = JSON.parse(readFileSync('public/data/meta.json', 'utf8')) as Meta
  const shard = (key: string) => JSON.parse(readFileSync(`public/data/n/${key}.json`, 'utf8')) as Shard

  it('covers 1880 to 2025 with a full life table', () => {
    expect(meta.first).toBe(1880)
    expect(meta.last).toBe(2025)
    expect(meta.life.F).toHaveLength(120)
    expect(meta.life.F[0]).toBe(1)
  })

  it('puts Linda in her seventies with a 1947 peak', () => {
    const s = computeStats('Linda', shard('li').Linda, meta)
    expect(s.peakYear).toBe(1947)
    expect(s.medianAge).toBeGreaterThanOrEqual(70)
    expect(s.medianAge).toBeLessThanOrEqual(76)
    expect(s.kind).toBe('boomer')
    // more than 1.4 million Lindas were born, and fewer are alive than were born
    expect(s.totalBorn).toBeGreaterThan(1_400_000)
    expect(s.totalAlive).toBeLessThan(s.totalBorn)
  })

  it('never estimates more people alive than were born, for a sample of names', () => {
    for (const [key, name] of [['je', 'Jennifer'], ['ke', 'Kevin'], ['co', 'Coco'], ['do', 'Dorothy']] as const) {
      const s = computeStats(name, shard(key)[name], meta)
      expect(s.totalAlive).toBeLessThanOrEqual(s.totalBorn)
      s.living.forEach((v, i) => expect(v).toBeLessThanOrEqual(s.births[i] + 1e-9))
    }
  })
})
