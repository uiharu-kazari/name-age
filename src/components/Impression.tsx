import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { Lang, Strings } from '../lib/i18n'
import { fetchImpression, track } from '../lib/track'

interface Props {
  name: string
  lang: Lang
  t: Strings
  /** the name is not in the US records; ask where it comes from instead */
  unknown?: boolean
  /** the name is rare in the US records, so its origin is the more useful question */
  origin?: boolean
}

/**
 * Optional AI note: how the name lands with Americans, written by an open
 * model on Nebius Token Factory. Asked for explicitly, labelled as AI, and
 * shown with the model name and its real response time.
 */
export function Impression({ name, lang, t, unknown = false, origin = false }: Props) {
  const [askedFor, setAskedFor] = useState<string | null>(null)
  const key = `${name}:${lang}`
  const asked = askedFor === key

  const note = useQuery({
    queryKey: ['impression', name, lang],
    queryFn: () => fetchImpression(name, lang),
    enabled: asked,
    staleTime: Infinity,
    retry: false,
  })

  const errorText = (code: string) =>
    code === 'daily_limit' ? t.imp.limit : code === 'unknown_name' ? t.imp.unknown : t.imp.failed

  return (
    <section id={unknown ? undefined : 'ai-note'} className={`scroll-mt-6 px-5 sm:px-10 ${unknown ? 'pt-3' : 'pt-12 sm:pt-14'}`}>
      {!unknown && <h2 className="font-mono text-xs tracking-[0.18em] text-ink-soft uppercase">{t.imp.title}</h2>}

      {!asked || note.isError ? (
        <div className="mt-4">
          {asked && note.isError && (
            <p className="mb-3 font-mono text-sm text-stamp">{errorText((note.error as Error).message)}</p>
          )}
          <button
            type="button"
            onClick={() => {
              if (asked) void note.refetch()
              else {
                setAskedFor(key)
                track('impression', name, lang)
              }
            }}
            className="cursor-pointer border-2 border-ink px-5 py-3 text-left font-mono text-sm transition-colors hover:bg-ink hover:text-paper"
          >
            {asked ? t.retry : unknown || origin ? t.imp.askOrigin(name) : t.imp.ask(name)}
          </button>
          <p className="mt-3 max-w-[70ch] font-mono text-[11px] leading-relaxed text-ink-soft sm:text-xs">
            {t.imp.caveat}
          </p>
        </div>
      ) : note.isPending ? (
        <p className="mt-4 animate-pulse font-mono text-sm text-ink-soft">{t.imp.loading}</p>
      ) : (
        <div className="animate-rise">
          <p className="mt-4 max-w-[58ch] font-display text-[1.3rem] leading-[1.4] font-[420] italic sm:text-[1.55rem]">
            {note.data.text}
          </p>
          <p className="mt-4 max-w-[70ch] font-mono text-[11px] leading-relaxed text-ink-soft sm:text-xs">
            {t.imp.meta(note.data.model, (note.data.ms / 1000).toFixed(1), note.data.cached)}
            <br />
            {t.imp.caveat}
          </p>
        </div>
      )}
    </section>
  )
}
