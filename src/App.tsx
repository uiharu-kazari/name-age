import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, Link2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Chart } from './components/Chart'
import { Fit } from './components/Fit'
import { Game } from './components/Game'
import { Impression } from './components/Impression'
import { ShareCard } from './components/ShareCard'
import { cleanName, fetchMeta, fetchShard, hasNonLatin, shardKey } from './lib/data'
import { STRINGS, type Lang, type Strings, type Who } from './lib/i18n'
import { computeStats, suggest, type NameStats } from './lib/stats'
import { fetchStats, track } from './lib/track'
import { usePrefs } from './store'

const EXAMPLE = 'Linda'

function useCountUp(value: number | null, ms = 600): number | null {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (value === null || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(value)
      return
    }
    let frame = 0
    const start = performance.now()
    let from: number | null = null
    const step = (now: number) => {
      setShown((prev) => {
        if (from === null) from = prev ?? value
        const k = Math.min(1, (now - start) / ms)
        return Math.round(from + (value - from) * (1 - (1 - k) ** 3))
      })
      if (now - start < ms) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, ms])
  return shown
}

export default function App() {
  const lang = usePrefs((s) => s.lang)
  const setLang = usePrefs((s) => s.setLang)
  const t = STRINGS[lang]

  const [input, setInput] = useState(() => cleanName(new URLSearchParams(location.search).get('n') ?? ''))
  const [typed, setTyped] = useState(input)
  useEffect(() => {
    const id = setTimeout(() => setTyped(cleanName(input)), 320)
    return () => clearTimeout(id)
  }, [input])

  // the game on its own: opened from a shared score link or the invitation under the name field
  const [playing, setPlaying] = useState(() => new URLSearchParams(location.search).has('play'))

  // Listen to the field directly as well as through React. Autofill, voice typing and
  // scripted input can change the field in ways React's own change tracking skips, and
  // the page should answer whatever the field says.
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = field.current
    if (!el) return
    const sync = () => setInput(el.value)
    el.addEventListener('input', sync)
    el.addEventListener('change', sync)
    return () => {
      el.removeEventListener('input', sync)
      el.removeEventListener('change', sync)
    }
  }, [playing])

  const name = typed.length >= 2 ? typed : EXAMPLE
  const isExample = typed.length < 2

  const meta = useQuery({ queryKey: ['meta'], queryFn: fetchMeta, staleTime: Infinity })
  const shard = useQuery({
    queryKey: ['shard', shardKey(name)],
    queryFn: () => fetchShard(shardKey(name)),
    staleTime: Infinity,
    placeholderData: keepPreviousData,
  })

  const settled = meta.isSuccess && shard.isSuccess && !shard.isPlaceholderData
  const record = settled ? shard.data[name] : undefined
  const stats = useMemo(
    () => (record && meta.data ? computeStats(name, record, meta.data) : null),
    [record, meta.data, name],
  )

  // keep the last good result on screen while the next one loads
  const [last, setLast] = useState<NameStats | null>(null)
  if (stats && stats !== last) setLast(stats)
  const shown = stats ?? last

  const failed = meta.isError || shard.isError
  const notFound = settled && !record && !isExample
  const close = notFound && shard.data ? suggest(shard.data, name) : []

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])

  useEffect(() => track('visit'), [])
  const foundName = stats && !isExample ? stats.name : null
  // count a lookup only once the name has stayed on screen, not for every keystroke
  useEffect(() => {
    if (!foundName) return
    const id = setTimeout(() => track('lookup', foundName, usePrefs.getState().lang), 1500)
    return () => clearTimeout(id)
  }, [foundName])
  const missedName = notFound ? name : null
  useEffect(() => {
    if (!missedName) return
    const id = setTimeout(() => track('miss', missedName, usePrefs.getState().lang), 1500)
    return () => clearTimeout(id)
  }, [missedName])

  const usage = useQuery({ queryKey: ['usage'], queryFn: fetchStats, staleTime: 60_000, retry: false })
  const fmt = new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (playing) params.set('play', '1')
    else params.delete('play')
    if (stats && !isExample && !playing) params.set('n', stats.name)
    else params.delete('n')
    const query = params.toString()
    history.replaceState(null, '', query ? `?${query}` : location.pathname)
    document.title = playing
      ? `${t.game.title} — Name Age`
      : stats && !isExample && stats.medianAge !== null
        ? `${stats.name}: ${stats.medianAge} — Name Age`
        : 'Name Age — how old does your name sound?'
  }, [stats, isExample, playing, t])

  const pick = (value: string) => {
    setPlaying(false)
    setInput(value)
    setTyped(value)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const play = (on: boolean) => {
    setPlaying(on)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1500px] flex-col">
      <header className="flex items-start justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-9">
        <div>
          <h1 className="font-display text-[clamp(3rem,8.5vw,6.5rem)] leading-[0.86] font-[620] tracking-[-0.035em]">
            Name <em className="font-[480] text-stamp">Age</em>
          </h1>
          <p className="mt-3 max-w-[40ch] text-[15px] leading-snug text-ink-soft sm:mt-4 sm:text-lg">{t.tagline}</p>
        </div>
        <LangToggle lang={lang} onChange={setLang} />
      </header>

      {playing ? (
        <main className="flex-1">
          <Game t={t} lang={lang} lead onPick={pick} onBack={() => play(false)} />
        </main>
      ) : (
        <>
          <form
            className="px-5 pt-8 sm:px-10 sm:pt-12"
            onSubmit={(e) => {
              e.preventDefault()
              // Read the field itself, not our copy of it: autofill, voice typing and scripted
              // input can fill the field without the keystrokes that keep the copy current.
              const value = String(new FormData(e.currentTarget).get('name') ?? '')
              setInput(value)
              setTyped(cleanName(value))
              ;(document.activeElement as HTMLElement | null)?.blur()
            }}
          >
            <div className="flex flex-wrap items-baseline gap-x-[0.35em] gap-y-1 font-display text-[clamp(1.7rem,4.6vw,3.25rem)] leading-tight font-[420]">
              <span>{t.askBefore}</span>
              <span className="relative inline-block max-w-full">
                <input
                  ref={field}
                  name="name"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.placeholder}
                  aria-label={t.inputLabel}
                  autoCapitalize="words"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  maxLength={24}
                  className="peer w-[8.2em] max-w-full border-b-[3px] border-ink bg-transparent pr-[1.2em] pb-0.5 text-stamp italic placeholder:text-ink-soft/55 placeholder:not-italic focus:border-stamp focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label={t.go}
                  title={t.go}
                  className="absolute right-0 bottom-[0.2em] flex size-[1.1em] cursor-pointer items-center justify-center text-ink hover:text-stamp peer-focus:text-stamp"
                >
                  <ArrowRight className="size-[0.62em]" strokeWidth={2.2} aria-hidden="true" />
                </button>
              </span>
              <span>{t.askAfter}</span>
            </div>
            <p className="mt-4 font-mono text-[13px] leading-relaxed text-ink-soft sm:text-sm">
              {hasNonLatin(input) ? (
                <span className="text-stamp">{t.nonLatin}</span>
              ) : (
                <>
                  {isExample ? t.tryLabel : t.tryAnother}{' '}
                  {t.tries.map((n, i) => (
                    <span key={n}>
                      <button
                        type="button"
                        onClick={() => pick(n)}
                        className="cursor-pointer underline decoration-rule decoration-2 underline-offset-4 hover:text-stamp hover:decoration-stamp"
                      >
                        {n}
                      </button>
                      {i < t.tries.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </>
              )}
            </p>
            <p className="mt-1.5 font-mono text-[13px] leading-relaxed sm:text-sm">
              <button
                type="button"
                onClick={() => play(true)}
                className="cursor-pointer text-ink-soft underline decoration-rule decoration-2 underline-offset-4 hover:text-stamp hover:decoration-stamp"
              >
                {t.game.invite} →
              </button>
            </p>
          </form>

          <main className="relative flex-1 pt-8 sm:pt-10" aria-live="polite">
            {!failed && !notFound && !stats && !isExample && (
              <p className="absolute top-1.5 left-5 animate-late font-mono text-[13px] text-stamp sm:top-2.5 sm:left-10">
                {t.looking(name)}
              </p>
            )}
            {failed ? (
              <Notice title={t.errorTitle} body={t.errorBody}>
                <button
                  type="button"
                  onClick={() => {
                    void meta.refetch()
                    void shard.refetch()
                  }}
                  className="cursor-pointer border-2 border-ink px-4 py-2 font-mono text-sm hover:bg-ink hover:text-paper"
                >
                  {t.retry}
                </button>
              </Notice>
            ) : notFound ? (
              <Notice
                title={t.notFoundTitle(name)}
                body={t.notFoundBody}
                after={
                  <div className="-mx-5 sm:-mx-10">
                    <p className="px-5 pt-10 font-mono text-sm text-ink-soft sm:px-10">{t.notFoundAsk}</p>
                    <Impression name={name} lang={lang} t={t} unknown />
                  </div>
                }
              >
                {close.length > 0 && (
                  <p className="font-mono text-sm text-ink-soft">
                    {t.didYouMean}:{' '}
                    {close.map((n, i) => (
                      <span key={n}>
                        <button
                          type="button"
                          onClick={() => pick(n)}
                          className="cursor-pointer text-ink underline decoration-rule decoration-2 underline-offset-4 hover:text-stamp hover:decoration-stamp"
                        >
                          {n}
                        </button>
                        {i < close.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </p>
                )}
              </Notice>
            ) : shown ? (
              <Result stats={shown} t={t} lang={lang} isExample={isExample} busy={!stats} onPick={pick} />
            ) : (
              <p className="px-5 font-mono text-sm text-ink-soft sm:px-10">{t.loading}</p>
            )}
            {!failed && <Game t={t} lang={lang} onPick={pick} />}
          </main>
        </>
      )}

      <footer className="mt-16 border-t-2 border-ink px-5 py-8 text-ink-soft sm:px-10">
        <h2 className="font-mono text-xs tracking-[0.18em] uppercase">{t.method}</h2>
        <p className="mt-3 max-w-[78ch] text-[15px] leading-relaxed">
          {meta.data ? t.methodBody(meta.data.first, meta.data.last, meta.data.life.label) : ''}
        </p>
        {usage.data && usage.data.recent.length >= 3 && (
          <p className="mt-6 max-w-[78ch] font-mono text-[13px] leading-relaxed">
            {t.recent}:{' '}
            {usage.data.recent.map((n, i) => (
              <span key={n}>
                <button
                  type="button"
                  onClick={() => pick(n)}
                  className="cursor-pointer text-ink underline decoration-rule decoration-2 underline-offset-4 hover:text-stamp hover:decoration-stamp"
                >
                  {n}
                </button>
                {i < usage.data.recent.length - 1 ? ', ' : ''}
              </span>
            ))}
          </p>
        )}
        <p className="mt-4 font-mono text-xs leading-relaxed">
          {usage.data && usage.data.lookups >= 10
            ? `${t.counted(fmt.format(usage.data.lookups), fmt.format(usage.data.active))}. `
            : ''}
          {t.privacy} {t.builtFor}
        </p>
      </footer>
    </div>
  )
}

function LangToggle({ lang, onChange }: { lang: Lang; onChange: (lang: Lang) => void }) {
  const item = (code: Lang, label: string) => (
    <button
      type="button"
      onClick={() => onChange(code)}
      aria-pressed={lang === code}
      className={`cursor-pointer px-1 py-1 ${lang === code ? 'text-ink underline decoration-stamp decoration-2 underline-offset-4' : 'text-ink-soft hover:text-ink'}`}
    >
      {label}
    </button>
  )
  return (
    <div className="flex shrink-0 items-center gap-1 pt-1 font-mono text-sm">
      {item('en', 'EN')}
      <span className="text-rule">/</span>
      {item('zh', '中文')}
    </div>
  )
}

interface NoticeProps {
  title: string
  body: string
  children?: React.ReactNode
  after?: React.ReactNode
}

function Notice({ title, body, children, after }: NoticeProps) {
  return (
    <div className="animate-rise px-5 sm:px-10">
      <h2 className="font-display text-3xl font-[520] sm:text-5xl">{title}</h2>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-soft">{body}</p>
      <div className="mt-6">{children}</div>
      {after}
    </div>
  )
}

interface ResultProps {
  stats: NameStats
  t: Strings
  lang: Lang
  isExample: boolean
  busy: boolean
  onPick: (name: string) => void
}

function Result({ stats, t, lang, isExample, busy, onPick }: ResultProps) {
  const birthYear = usePrefs((s) => s.birthYear)
  const fmt = new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US')
  const age = useCountUp(stats.medianAge)
  const who: Who = stats.femaleShare >= 0.9 ? 'woman' : stats.femaleShare <= 0.1 ? 'man' : 'person'
  const majority = stats.femaleShare >= 0.5 ? 'F' : 'M'
  const majorityShare = majority === 'F' ? stats.femaleShare : 1 - stats.femaleShare
  const pct = majorityShare > 0.995 ? '>99%' : `${Math.round(majorityShare * 100)}%`
  const round = (n: number) => fmt.format(n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n))

  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = `${location.origin}/?n=${stats.name}&src=share`
    const text = t.shareText(stats.name, stats.medianAge)
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'Name Age', text, url })
        return
      }
      await navigator.clipboard.writeText(`${text} ${url}`)
      track('share', stats.name, lang)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // the visitor dismissed the share sheet; nothing to do
    }
  }

  const facts: [string, string, string?][] = [
    [
      t.facts.peak,
      String(stats.peakYear),
      t.facts.peakDetail(fmt.format(stats.peakCount), fmt.format(Math.round(stats.peakOneIn)), stats.peakSex),
    ],
    [t.facts.alive, round(stats.totalAlive)],
    [t.facts.everBorn, fmt.format(stats.totalBorn)],
    [t.facts.split, t.facts.splitValue(pct, majority)],
    [t.facts.latest(stats.last), fmt.format(stats.latestCount)],
    [t.facts.trend, t.facts.trendValue[stats.trend]],
    [t.facts.firstSeen, String(stats.firstSeen)],
  ]

  return (
    <div className={`transition-opacity duration-200 ${busy ? 'opacity-45' : ''}`}>
      <section className="grid items-start gap-x-14 gap-y-7 px-5 sm:px-10 lg:grid-cols-[minmax(0,27rem)_1fr]">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-ink-soft uppercase">
            {isExample ? `${t.example} · ` : ''}
            {stats.name}
          </p>
          <p className="mt-1 font-display text-[clamp(8.5rem,26vw,17rem)] leading-[0.78] font-[380] tracking-[-0.05em] tabular-nums">
            {age ?? t.noAge}
          </p>
          <p className="mt-4 font-mono text-xs tracking-wide text-ink-soft sm:text-[13px]">
            {stats.medianAge === null ? t.noAgeNote : `${t.yearsOld} · ${t.how.line(stats.name, round(stats.totalAlive))}`}
          </p>
          {stats.medianAge !== null && stats.totalAlive < 300 && (
            <p className="mt-1 font-mono text-xs text-stamp">{t.smallSample(fmt.format(Math.round(stats.totalAlive)))}</p>
          )}
          {stats.medianAge !== null && stats.youngAge !== null && stats.oldAge !== null && (
            <details className="group mt-3 max-w-[46ch]">
              <summary className="cursor-pointer list-none font-mono text-[13px] text-ink underline decoration-stamp decoration-2 underline-offset-4 hover:text-stamp [&::-webkit-details-marker]:hidden">
                {t.how.open(stats.medianAge)}
                <span className="ml-1 inline-block transition-transform group-open:rotate-90">›</span>
              </summary>
              <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-[15px] leading-relaxed text-ink-soft marker:font-mono marker:text-stamp">
                <li>{t.how.born(stats.name, fmt.format(stats.totalBorn), stats.firstSeen, stats.last)}</li>
                <li>
                  {t.how.alive(
                    round(stats.totalAlive),
                    fmt.format(stats.peakCount),
                    stats.peakYear,
                    round(stats.living[stats.peakYear - stats.first]),
                  )}
                </li>
                <li>{t.how.middle(stats.medianAge, stats.youngAge, stats.oldAge)}</li>
              </ol>
              <p className="mt-3 font-mono text-xs leading-relaxed text-ink-soft">{t.how.source}</p>
            </details>
          )}
        </div>

        <div className="max-w-[46ch] pb-1 lg:pt-7">
          <span key={`${stats.name}-${stats.kind}`} className="stamp animate-stamp text-[13px] sm:text-sm">
            {t.kind[stats.kind]}
          </span>
          {stats.medianAge !== null && (
            <p className="mt-5 font-display text-[1.45rem] leading-[1.25] font-[440] sm:text-[1.9rem]">
              {t.persona(stats.name, stats.medianAge, who, stats.kind === 'rare')}{' '}
              {stats.youngAge !== null && stats.oldAge !== null && stats.oldAge > stats.youngAge
                ? t.spread(stats.youngAge, stats.oldAge)
                : ''}
            </p>
          )}
          <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
            {stats.kind === 'rare' ? t.rareNote(fmt.format(stats.totalBorn)) : t.kindNote[stats.kind]}
          </p>
          {stats.kind === 'rare' && (
            <a
              href="#ai-note"
              className="mt-3 inline-block font-mono text-[13px] text-ink underline decoration-stamp decoration-2 underline-offset-4 hover:text-stamp"
            >
              {t.imp.askOrigin(stats.name)} ↓
            </a>
          )}
        </div>
      </section>

      <div className="mt-9 sm:mt-10">
        <Chart
          stats={stats}
          lang={lang}
          youYear={birthYear}
          youLabel={birthYear === null ? undefined : t.youMark(birthYear)}
        />
      </div>

      <Fit stats={stats} t={t} onPick={onPick} />

      <section className="px-5 pt-10 sm:px-10">
        <dl className="grid gap-x-14 sm:grid-cols-2">
          {facts.map(([label, value, detail]) => (
            <div key={label} className="flex items-baseline justify-between gap-6 border-t border-rule py-3.5">
              <dt className="font-mono text-xs tracking-wide text-ink-soft sm:text-[13px]">{label}</dt>
              <dd className="text-right">
                <span className="font-display text-2xl font-[480] tabular-nums">{value}</span>
                {detail && <span className="block font-mono text-[11px] text-ink-soft sm:text-xs">{detail}</span>}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <ShareCard stats={stats} t={t} lang={lang} />
          <button
            type="button"
            onClick={share}
            className="inline-flex cursor-pointer items-center gap-2.5 border-2 border-ink px-5 py-3 font-mono text-sm transition-colors hover:bg-ink hover:text-paper"
          >
            {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
            {copied ? t.copied : t.share}
          </button>
        </div>
      </section>

      <Impression name={stats.name} lang={lang} t={t} origin={stats.kind === 'rare'} />
    </div>
  )
}
