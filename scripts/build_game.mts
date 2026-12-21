// Builds public/data/game.json: the best-known names in the records and how old
// each one sounds, for the "Which name is older?" game. The ages come from the
// same computeStats() the page uses, so the game and a lookup can never disagree.
//
//   node scripts/build_game.mts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { computeStats } from '../src/lib/stats.ts'

const DATA = new URL('../public/data/', import.meta.url)
const POOL = 320

const meta = JSON.parse(readFileSync(new URL('meta.json', DATA), 'utf8'))
const rows: [string, number, number][] = []

for (const file of readdirSync(new URL('n/', DATA))) {
  if (!file.endsWith('.json')) continue
  const shard = JSON.parse(readFileSync(new URL(`n/${file}`, DATA), 'utf8'))
  for (const [name, raw] of Object.entries(shard)) {
    const stats = computeStats(name, raw as never, meta)
    if (stats.medianAge !== null) rows.push([name, stats.medianAge, stats.totalAlive])
  }
}

// The names with the most living bearers are the ones a visitor is likely to have met.
rows.sort((a, b) => b[2] - a[2])
const names = rows.slice(0, POOL).map(([name, age]) => [name, age])
const least = Math.round(rows[POOL - 1][2])

writeFileSync(new URL('game.json', DATA), JSON.stringify({ names }))
console.log(`${names.length} names, the least common has about ${least} living bearers`)
const ages = names.map((n) => n[1] as number).sort((a, b) => a - b)
console.log(`ages ${ages[0]}–${ages[ages.length - 1]}, median ${ages[ages.length >> 1]}`)
