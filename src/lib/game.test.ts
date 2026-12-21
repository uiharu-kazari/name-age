import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { computeStats } from './stats'
import { makeRounds, olderSide, ROUNDS, type GameName } from './game'

const read = (path: string) => JSON.parse(readFileSync(new URL(`../../public/data/${path}`, import.meta.url), 'utf8'))
const pool = read('game.json').names as GameName[]

/** Small deterministic generator so a failing draw can be reproduced. */
function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('game data', () => {
  it('holds well-known names with the age a lookup shows', () => {
    expect(pool.length).toBeGreaterThanOrEqual(300)
    const meta = read('meta.json')
    for (const [name, age] of [pool[0], pool[57], pool[pool.length - 1], pool.find((n) => n[0] === 'Linda')!]) {
      const shard = read(`n/${name.slice(0, 2).toLowerCase()}.json`)
      expect(computeStats(name, shard[name], meta).medianAge).toBe(age)
    }
  })
})

describe('makeRounds', () => {
  it('always deals ten pairs with one right answer and no repeated name', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const rounds = makeRounds(pool, seeded(seed))
      expect(rounds).toHaveLength(ROUNDS)
      const names = rounds.flatMap((r) => [r.left[0], r.right[0]])
      expect(new Set(names).size).toBe(ROUNDS * 2)
      for (const round of rounds) expect(round.left[1]).not.toBe(round.right[1])
    }
  })

  it('starts with wide gaps and ends with close ones', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const gaps = makeRounds(pool, seeded(seed)).map((r) => Math.abs(r.left[1] - r.right[1]))
      expect(Math.min(...gaps.slice(0, 3))).toBeGreaterThanOrEqual(30)
      expect(Math.max(...gaps.slice(7))).toBeLessThanOrEqual(14)
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(6)
    }
  })

  it('puts the older name on either side', () => {
    const sides = new Set<string>()
    for (let seed = 1; seed <= 40; seed++) for (const r of makeRounds(pool, seeded(seed))) sides.add(olderSide(r))
    expect(sides).toEqual(new Set(['left', 'right']))
  })

  it('names the older side', () => {
    expect(olderSide({ left: ['Linda', 73], right: ['Liam', 9] })).toBe('left')
    expect(olderSide({ left: ['Liam', 9], right: ['Linda', 73] })).toBe('right')
  })

  it('stops early instead of looping when the pool is too small', () => {
    expect(makeRounds([['Linda', 73]], seeded(1))).toEqual([])
    expect(makeRounds([], seeded(1))).toEqual([])
  })
})
