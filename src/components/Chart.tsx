import { useEffect, useMemo, useRef, useState } from 'react'
import { STRINGS, type Lang } from '../lib/i18n'
import type { NameStats } from '../lib/stats'

/** Ease an array of numbers toward a new target so one name's curve morphs into the next. */
function useTween(target: number[], ms = 700): number[] {
  const [current, setCurrent] = useState(target)
  const live = useRef(target)

  useEffect(() => {
    const from = live.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (from === target) return
    if (still || from.length !== target.length) {
      live.current = target
      setCurrent(target)
      return
    }
    let frame = 0
    const start = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms)
      const eased = 1 - (1 - k) ** 3
      const next = k === 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * eased)
      live.current = next
      setCurrent(next)
      if (k < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])

  return current
}

interface Props {
  stats: NameStats
  lang: Lang
  /** birth year of the visitor, drawn as a marker when known */
  youYear?: number | null
  youLabel?: string
}

export function Chart({ stats, lang, youYear, youLabel }: Props) {
  const t = STRINGS[lang]
  const fmt = new Intl.NumberFormat(lang === 'zh' ? 'zh-CN' : 'en-US')
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const count = stats.births.length
  const target = useMemo(() => {
    const max = Math.max(...stats.births, 1)
    return [...stats.births.map((v) => v / max), ...stats.living.map((v) => v / max)]
  }, [stats])
  const tween = useTween(target)
  const born = tween.slice(0, count)
  const alive = tween.slice(count)

  const small = width < 640
  const height = small ? 230 : 320
  const top = 40
  const base = height - 28
  const x = (i: number) => (i / (count - 1)) * width
  const y = (v: number) => base - v * (base - top)
  const points = (vals: number[]) => vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' L')
  const area = (vals: number[]) => `M0,${base} L${points(vals)} L${width},${base} Z`

  const idx = (year: number) => Math.min(count - 1, Math.max(0, year - stats.first))
  const anchorFor = (px: number, pad: number) => (px < pad ? 'start' : px > width - pad ? 'end' : 'middle')

  const peakX = x(idx(stats.peakYear))
  const medianYear = stats.medianAge === null ? null : stats.refYear - stats.medianAge
  const medianX = medianYear === null ? 0 : x(idx(medianYear))
  // put the label on the side away from the peak, unless it would run off the edge
  const medianRight = medianX > width - 190 ? false : medianX < 190 ? true : peakX <= medianX
  const step = small ? 30 : 10
  const ticks: number[] = []
  for (let year = small ? 1900 : Math.ceil(stats.first / step) * step; year <= stats.last; year += step) {
    ticks.push(year)
  }
  const youShown = youYear != null && youYear >= stats.first && youYear <= stats.last

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - box.left) / box.width
    setHover(Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1)))))
  }

  return (
    <figure className="m-0">
      <figcaption className="flex min-h-10 flex-wrap items-end gap-x-6 gap-y-1 px-5 pb-2 font-mono text-[11px] tracking-wide text-ink-soft sm:px-10 sm:text-xs">
        {hover === null ? (
          <>
            <span className="flex items-center gap-2">
              <svg width="18" height="10" aria-hidden="true">
                <rect width="18" height="10" fill="url(#hatch)" stroke="var(--color-ink)" />
              </svg>
              {t.legendBorn}
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-[18px] bg-living" />
              {t.legendAlive}
            </span>
          </>
        ) : (
          <span className="text-ink">
            {t.hover(
              stats.first + hover,
              fmt.format(stats.births[hover]),
              fmt.format(Math.round(stats.living[hover])),
            )}
          </span>
        )}
      </figcaption>

      <div ref={wrap} className="w-full">
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${stats.name}: ${t.legendBorn}, ${stats.first}–${stats.last}`}
            className="block touch-pan-y select-none"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="5" stroke="var(--color-ink)" strokeWidth="1" opacity="0.42" />
              </pattern>
            </defs>

            <path d={area(born)} fill="url(#hatch)" />
            <path d={area(alive)} fill="var(--color-living)" />
            <path d={`M${points(born)}`} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="0" x2={width} y1={base} y2={base} stroke="var(--color-ink)" strokeWidth="1.5" />

            {ticks.map((year) => {
              const px = x(idx(year))
              return (
                <g key={year}>
                  <line x1={px} x2={px} y1={base} y2={base + 5} stroke="var(--color-ink)" />
                  <text
                    x={px < 20 ? 8 : px}
                    y={base + 19}
                    textAnchor={px < 20 ? 'start' : px > width - 22 ? 'end' : 'middle'}
                    className="fill-ink-soft font-mono text-[11px]"
                  >
                    {year}
                  </text>
                </g>
              )
            })}

            {/* peak */}
            <line x1={peakX} x2={peakX} y1={top - 6} y2={top} stroke="var(--color-stamp)" strokeWidth="1.5" />
            <text
              x={peakX}
              y={top - 12}
              textAnchor={anchorFor(peakX, 70)}
              className="fill-stamp font-mono text-[11px] font-medium tracking-wider uppercase sm:text-xs"
            >
              {t.peakMark} {stats.peakYear}
            </text>

            {/* where the typical living bearer sits */}
            {medianYear !== null && (
              <g>
                <line
                  x1={medianX}
                  x2={medianX}
                  y1={top + 26}
                  y2={base}
                  stroke="var(--color-paper)"
                  strokeWidth="3"
                />
                <line
                  x1={medianX}
                  x2={medianX}
                  y1={top + 26}
                  y2={base}
                  stroke="var(--color-ink)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {!small && (
                  <text
                    x={medianX + (medianRight ? 8 : -8)}
                    y={top + 36}
                    textAnchor={medianRight ? 'start' : 'end'}
                    stroke="var(--color-paper)"
                    strokeWidth="4"
                    paintOrder="stroke"
                    className="fill-ink font-mono text-xs"
                  >
                    {t.medianMark(medianYear)}
                  </text>
                )}
              </g>
            )}

            {/* the visitor */}
            {youShown && youYear != null && (
              <g>
                <line
                  x1={x(idx(youYear))}
                  x2={x(idx(youYear))}
                  y1={top + 52}
                  y2={base}
                  stroke="var(--color-stamp)"
                  strokeWidth="2"
                />
                {!small && (
                  <text
                    x={x(idx(youYear)) + (x(idx(youYear)) < width - 120 ? 8 : -8)}
                    y={top + 62}
                    textAnchor={x(idx(youYear)) < width - 120 ? 'start' : 'end'}
                    stroke="var(--color-paper)"
                    strokeWidth="4"
                    paintOrder="stroke"
                    className="fill-stamp font-mono text-xs font-medium"
                  >
                    {youLabel}
                  </text>
                )}
              </g>
            )}

            {hover !== null && (
              <line x1={x(hover)} x2={x(hover)} y1={top} y2={base} stroke="var(--color-ink)" strokeWidth="1" />
            )}
          </svg>
        )}
        {width === 0 && <div style={{ height }} />}
      </div>

      {small && width > 0 && (medianYear !== null || youShown) && (
        <p className="flex flex-wrap gap-x-5 gap-y-1 px-5 pt-3 font-mono text-[11px] text-ink-soft">
          {medianYear !== null && (
            <span className="flex items-center gap-2">
              <span className="inline-block h-3.5 border-l-2 border-dashed border-ink" />
              {t.medianMark(medianYear)}
            </span>
          )}
          {youShown && (
            <span className="flex items-center gap-2 text-stamp">
              <span className="inline-block h-3.5 border-l-2 border-stamp" />
              {youLabel}
            </span>
          )}
        </p>
      )}
    </figure>
  )
}
