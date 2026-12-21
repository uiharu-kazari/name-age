/** [name, how old it sounds] — built by scripts/build_game.mts from the same statistics as a lookup. */
export type GameName = [name: string, age: number]

export type Side = 'left' | 'right'

export interface Round {
  left: GameName
  right: GameName
}

/** How far apart the two ages may be, round by round: the game starts easy and ends close. */
const GAPS: [min: number, max: number][] = [
  [30, 99],
  [30, 99],
  [30, 99],
  [15, 29],
  [15, 29],
  [15, 29],
  [15, 29],
  [6, 14],
  [6, 14],
  [6, 14],
]

export const ROUNDS = GAPS.length

/** Ten pairs with no name used twice. Ages in a pair always differ, so there is one right answer. */
export function makeRounds(pool: GameName[], random: () => number = Math.random): Round[] {
  const used = new Set<string>()
  const rounds: Round[] = []
  const draw = <T>(items: T[]) => items[Math.min(items.length - 1, Math.floor(random() * items.length))]

  for (const [min, max] of GAPS) {
    const free = pool.filter(([name]) => !used.has(name))
    let round: Round | null = null
    for (let attempt = 0; attempt < 80 && !round && free.length > 1; attempt++) {
      const first = draw(free)
      const partners = free.filter(([, age]) => {
        const gap = Math.abs(age - first[1])
        return gap >= min && gap <= max
      })
      if (partners.length) round = { left: first, right: draw(partners) }
    }
    if (!round) break
    used.add(round.left[0]).add(round.right[0])
    rounds.push(round)
  }
  return rounds
}

export const olderSide = (round: Round): Side => (round.left[1] > round.right[1] ? 'left' : 'right')
