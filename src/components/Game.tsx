import { useQuery } from '@tanstack/react-query'
import { Check, Link2 } from 'lucide-react'
import { useState } from 'react'
import { fetchGame } from '../lib/data'
import { makeRounds, olderSide, type Round, type Side } from '../lib/game'
import type { Lang, Strings } from '../lib/i18n'
import { track } from '../lib/track'

interface Props {
  t: Strings
  lang: Lang
  /** the game is the main thing on the page (opened from a link or the invitation), not the section under a result */
  lead?: boolean
  onPick: (name: string) => void
  onBack?: () => void
}

const linkClass =
  'cursor-pointer font-mono text-[13px] text-ink underline decoration-rule decoration-2 underline-offset-4 hover:text-stamp hover:decoration-stamp'

/** "Which name is older?" — ten pairs, drawn from the best-known names, using the ages a lookup shows. */
export function Game({ t, lang, lead = false, onPick, onBack }: Props) {
  const pool = useQuery({ queryKey: ['game'], queryFn: fetchGame, staleTime: Infinity })
  const [rounds, setRounds] = useState<Round[] | null>(null)
  if (pool.data && !rounds) setRounds(makeRounds(pool.data))

  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<Side | null>(null)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [copied, setCopied] = useState(false)

  const heading = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h2 className="font-display text-[clamp(1.9rem,4.4vw,3rem)] leading-tight font-[520] tracking-[-0.02em]">
        {t.game.title}
      </h2>
      {lead && onBack && (
        <button type="button" onClick={onBack} className={linkClass}>
          {t.game.back} →
        </button>
      )}
    </div>
  )
  const frame = `scroll-mt-6 px-5 sm:px-10 ${lead ? 'pt-8 sm:pt-12' : 'pt-14 sm:pt-16'}`

  if (pool.isError) {
    return (
      <section id="game" className={frame}>
        {heading}
        <p className="mt-4 font-mono text-sm text-stamp">{t.errorBody}</p>
        <button
          type="button"
          onClick={() => void pool.refetch()}
          className="mt-4 cursor-pointer border-2 border-ink px-4 py-2 font-mono text-sm hover:bg-ink hover:text-paper"
        >
          {t.retry}
        </button>
      </section>
    )
  }
  if (!rounds) {
    return (
      <section id="game" className={frame}>
        {heading}
        <p className="mt-4 font-mono text-sm text-ink-soft">{t.loading}</p>
      </section>
    )
  }

  const total = rounds.length
  const score = answers.filter(Boolean).length
  const finished = index >= total

  const restart = () => {
    setRounds(makeRounds(pool.data ?? []))
    setIndex(0)
    setChoice(null)
    setAnswers([])
    setCopied(false)
  }

  const marks = (
    <span className="flex gap-1.5" role="img" aria-label={t.game.marks(score, answers.length - score)}>
      {rounds.map((round, i) => (
        <span
          key={round.left[0]}
          className={`size-3 border ${
            answers[i] === true
              ? 'border-living bg-living'
              : answers[i] === false
                ? 'border-stamp bg-stamp'
                : i === index
                  ? 'border-2 border-ink'
                  : 'border-ink/40'
          }`}
        />
      ))}
    </span>
  )

  if (finished) {
    const share = async () => {
      const url = `${location.origin}/?play=1&src=share`
      const text = t.game.shareText(score, total)
      try {
        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
          await navigator.share({ title: 'Name Age', text, url })
          return
        }
        await navigator.clipboard.writeText(`${text} ${url}`)
        track('share', undefined, lang)
        setCopied(true)
        setTimeout(() => setCopied(false), 2200)
      } catch {
        // the visitor dismissed the share sheet; nothing to do
      }
    }

    return (
      <section id="game" className={frame}>
        {heading}
        <div className="mt-6 grid animate-rise items-start gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,27rem)_1fr]">
          <div>
            <p className="font-display text-[clamp(7.5rem,24vw,15rem)] leading-[0.8] font-[380] tracking-[-0.05em] tabular-nums">
              {score}
              <span className="text-[0.36em] tracking-normal text-ink-soft">/{total}</span>
            </p>
            <div className="mt-6">{marks}</div>
          </div>
          <div className="max-w-[46ch] lg:pt-4">
            <span className="stamp animate-stamp text-[13px] sm:text-sm">{t.game.verdict(score)}</span>
            <p className="mt-5 font-display text-[1.45rem] leading-[1.25] font-[440] sm:text-[1.9rem]">
              {t.game.scoreLine(score, total)}
            </p>
            <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">{t.game.verdictNote(score)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={share}
                className="inline-flex cursor-pointer items-center gap-2.5 border-2 border-ink bg-ink px-5 py-3 font-mono text-sm text-paper transition-colors hover:border-stamp hover:bg-stamp"
              >
                {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
                {copied ? t.copied : t.game.share}
              </button>
              <button
                type="button"
                onClick={restart}
                className="cursor-pointer border-2 border-ink px-5 py-3 font-mono text-sm transition-colors hover:bg-ink hover:text-paper"
              >
                {t.game.again}
              </button>
            </div>
          </div>
        </div>

        <ol className="mt-10 grid gap-x-14 sm:grid-cols-2">
          {rounds.map((round, i) => (
            <li key={round.left[0]} className="flex items-baseline gap-4 border-t border-rule py-3">
              <span
                className={`w-4 shrink-0 font-mono text-sm ${answers[i] ? 'text-living' : 'text-stamp'}`}
                aria-label={answers[i] ? t.game.right : t.game.wrong}
              >
                {answers[i] ? '✓' : '✗'}
              </span>
              <span className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                {[round.left, round.right].map(([name, age]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onPick(name)}
                    className="group cursor-pointer font-display text-[1.3rem] leading-none font-[460] hover:text-stamp"
                  >
                    <span className="underline decoration-rule decoration-2 underline-offset-[5px] group-hover:decoration-stamp">
                      {name}
                    </span>
                    <sup className="ml-1 font-mono text-[11px] text-ink-soft">{age}</sup>
                  </button>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </section>
    )
  }

  const round = rounds[index]
  const answer = olderSide(round)
  const older = round[answer]
  const younger = round[answer === 'left' ? 'right' : 'left']

  const choose = (side: Side) => {
    if (choice !== null) return
    if (answers.length === 0) track('play', undefined, lang)
    setChoice(side)
    setAnswers([...answers, side === answer])
  }
  const next = () => {
    if (index + 1 >= total) track('score', undefined, lang)
    setIndex(index + 1)
    setChoice(null)
  }

  const option = (side: Side) => {
    const [name, age] = round[side]
    const open = choice === null
    const tone = open
      ? 'cursor-pointer border-ink hover:bg-ink hover:text-paper'
      : side === answer
        ? 'border-ink'
        : 'border-rule text-ink-soft'
    return (
      <button
        type="button"
        disabled={!open}
        onClick={() => choose(side)}
        aria-label={open ? t.game.choose(name) : `${name}: ${age} ${t.yearsOld}`}
        className={`group relative flex min-h-[8.5rem] flex-col justify-between border-2 px-5 py-4 text-left transition-colors sm:min-h-[13rem] sm:px-7 sm:py-6 ${tone}`}
      >
        <span className="font-display text-[clamp(2.2rem,6.2vw,4.75rem)] leading-none font-[520] tracking-[-0.025em] break-words">
          {name}
        </span>
        <span className="mt-5 flex items-baseline gap-2 font-mono text-[13px]">
          {open ? (
            <span className="font-display text-4xl leading-none text-ink-soft group-hover:text-paper/70 sm:text-5xl">?</span>
          ) : (
            <>
              <span className="font-display text-4xl leading-none font-[420] tabular-nums sm:text-5xl">{age}</span>
              {t.yearsOld}
            </>
          )}
        </span>
        {choice === side && (
          <span
            className="stamp absolute top-4 right-4 animate-stamp text-[11px] sm:text-xs"
            style={side === answer ? { color: 'var(--color-living)' } : undefined}
          >
            {side === answer ? t.game.right : t.game.wrong}
          </span>
        )}
      </button>
    )
  }

  return (
    <section id="game" className={frame}>
      {heading}
      <p className="mt-2 max-w-[56ch] text-[17px] leading-relaxed text-ink-soft">{t.game.intro}</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs tracking-[0.14em] text-ink-soft uppercase">
        <span>{t.game.round(index + 1, total)}</span>
        {marks}
      </div>

      <div key={index} className="mt-4 grid animate-rise gap-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-5">
        {option('left')}
        <span className="self-center text-center font-display text-xl text-ink-soft italic">{t.game.or}</span>
        {option('right')}
      </div>

      <div className="mt-5 min-h-[7.5rem]" aria-live="polite">
        {choice !== null && (
          <div className="animate-rise">
            <p className="max-w-[52ch] font-display text-[1.3rem] leading-snug font-[440] sm:text-[1.55rem]">
              {t.game.reveal(older[0], older[1], younger[0], younger[1])}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                autoFocus
                onClick={next}
                className="cursor-pointer border-2 border-ink bg-ink px-5 py-3 font-mono text-sm text-paper transition-colors hover:border-stamp hover:bg-stamp"
              >
                {index + 1 >= total ? t.game.finish : t.game.next} →
              </button>
              <button type="button" onClick={() => onPick(round.left[0])} className={linkClass}>
                {t.game.lookup(round.left[0])}
              </button>
              <button type="button" onClick={() => onPick(round.right[0])} className={linkClass}>
                {t.game.lookup(round.right[0])}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
