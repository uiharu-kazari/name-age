import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchYear, type Sex, type YearEntry } from '../lib/data'
import type { Strings } from '../lib/i18n'
import type { NameStats } from '../lib/stats'
import { track } from '../lib/track'
import { usePrefs } from '../store'

interface Props {
  stats: NameStats
  t: Strings
  onPick: (name: string) => void
}

/** "Does it fit you?" — compare the name's age with the visitor's, then suggest names of their own year. */
export function Fit({ stats, t, onPick }: Props) {
  const birthYear = usePrefs((s) => s.birthYear)
  const setBirthYear = usePrefs((s) => s.setBirthYear)
  const [draft, setDraft] = useState(birthYear ? String(birthYear) : '')
  const majority: Sex = stats.femaleShare >= 0.5 ? 'F' : 'M'
  const [sexChoice, setSexChoice] = useState<Sex | null>(null)
  const sex = sexChoice ?? majority

  const inRange = (y: number) => y >= stats.first && y <= stats.last
  const year = birthYear !== null && inRange(birthYear) ? birthYear : null

  const list = useQuery({
    queryKey: ['year', year],
    queryFn: () => fetchYear(year as number),
    enabled: year !== null,
    staleTime: Infinity,
  })

  const onChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4)
    setDraft(digits)
    if (digits.length === 4 && inRange(Number(digits))) {
      setBirthYear(Number(digits))
      track('fit')
    } else if (digits === '') {
      setBirthYear(null)
    }
  }

  const yourAge = year === null ? null : stats.refYear - year
  const gap = yourAge !== null && stats.medianAge !== null ? stats.medianAge - yourAge : null
  const entries = list.data?.[sex] ?? []
  const rank = entries.findIndex((e) => e[0] === stats.name) + 1
  const sameLetter = entries.filter((e) => e[0][0] === stats.name[0] && e[0] !== stats.name).slice(0, 8)
  const outOfRange = draft.length === 4 && !inRange(Number(draft))

  const names = (items: YearEntry[]) => (
    <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5">
      {items.map(([n, , age]) => (
        <li key={n}>
          <button
            type="button"
            onClick={() => {
              track('pick', n)
              onPick(n)
            }}
            className="group cursor-pointer font-display text-[1.35rem] leading-none font-[460] hover:text-stamp"
          >
            <span className="underline decoration-rule decoration-2 underline-offset-[5px] group-hover:decoration-stamp">
              {n}
            </span>
            {age !== null && <sup className="ml-1 font-mono text-[11px] text-ink-soft">{age}</sup>}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <section className="px-5 pt-12 sm:px-10 sm:pt-14">
      <h2 className="font-display text-[clamp(1.9rem,4.4vw,3rem)] leading-tight font-[520] tracking-[-0.02em]">
        {t.fit.title}
      </h2>
      <label className="mt-4 flex flex-wrap items-baseline gap-x-3 font-display text-[1.45rem] font-[420] sm:text-[1.75rem]">
        <span>{t.fit.askBefore}</span>
        <input
          value={draft}
          onChange={(e) => onChange(e.target.value)}
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="1998"
          aria-label={t.fit.yearLabel}
          maxLength={4}
          className="w-[3.4em] border-b-[3px] border-ink bg-transparent pb-0.5 text-center text-stamp tabular-nums placeholder:text-ink-soft/45 focus:border-stamp focus:outline-none"
        />
        <span>{t.fit.askAfter}</span>
      </label>

      {outOfRange && <p className="mt-3 font-mono text-sm text-stamp">{t.fit.range(stats.first, stats.last)}</p>}

      {year !== null && yourAge !== null && (
        <div className="animate-rise">
          <p className="mt-6 max-w-[52ch] font-display text-[1.35rem] leading-snug font-[440] sm:text-[1.6rem]">
            {gap === null || stats.medianAge === null
              ? t.fit.noAge(stats.name)
              : Math.abs(gap) <= 6
                ? t.fit.match(stats.name, stats.medianAge, yourAge)
                : gap > 0
                  ? t.fit.older(stats.name, stats.medianAge, yourAge, gap)
                  : t.fit.younger(stats.name, stats.medianAge, yourAge, -gap)}
          </p>

          {list.isError && <p className="mt-4 font-mono text-sm text-stamp">{t.errorBody}</p>}
          {list.isPending && <p className="mt-4 font-mono text-sm text-ink-soft">{t.loading}</p>}

          {list.data && (
            <>
              <p className="mt-3 font-mono text-[13px] text-ink-soft">
                {rank > 0 ? t.fit.ranked(stats.name, year, rank, sex) : t.fit.unranked(stats.name, year, sex)}
              </p>

              <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-rule pt-4">
                <h3 className="font-mono text-xs tracking-[0.14em] text-ink-soft uppercase">
                  {t.fit.classmates(year)}
                </h3>
                <div className="flex gap-3 font-mono text-sm">
                  {(['F', 'M'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={sex === s}
                      onClick={() => setSexChoice(s)}
                      className={`cursor-pointer ${sex === s ? 'text-ink underline decoration-stamp decoration-2 underline-offset-4' : 'text-ink-soft hover:text-ink'}`}
                    >
                      {s === 'F' ? t.fit.girls : t.fit.boys}
                    </button>
                  ))}
                </div>
              </div>
              {names(entries.slice(0, 12))}

              {sameLetter.length > 0 && (
                <>
                  <h3 className="mt-8 border-t border-rule pt-4 font-mono text-xs tracking-[0.14em] text-ink-soft uppercase">
                    {t.fit.sameLetter(stats.name[0], year)}
                  </h3>
                  {names(sameLetter)}
                </>
              )}
              <p className="mt-5 font-mono text-[11px] text-ink-soft sm:text-xs">{t.fit.legend}</p>
            </>
          )}
        </div>
      )}
    </section>
  )
}
