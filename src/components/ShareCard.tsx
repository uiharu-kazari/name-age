import { Download, ImageDown, Share2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { renderCard } from '../lib/card'
import type { Lang, Strings } from '../lib/i18n'
import type { NameStats } from '../lib/stats'
import { track } from '../lib/track'

interface Props {
  stats: NameStats
  t: Strings
  lang: Lang
}

/** Button that draws a share image for the current name and shows it in an overlay. */
export function ShareCard({ stats, t, lang }: Props) {
  const [card, setCard] = useState<{ url: string; inline: string; file: File } | null>(null)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const close = () => {
    if (card) URL.revokeObjectURL(card.url)
    setCard(null)
  }

  useEffect(() => {
    if (!card) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        URL.revokeObjectURL(card.url)
        setCard(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card])

  const make = async () => {
    setBusy(true)
    setFailed(false)
    try {
      const blob = await renderCard(stats, t, lang)
      const file = new File([blob], `name-age-${stats.name.toLowerCase()}.png`, { type: 'image/png' })
      // In-app browsers (WeChat, Xiaohongshu) can only press-and-hold save an inline
      // image, not a blob: address, so the preview uses a data URL.
      const inline = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
      })
      setCard({ url: URL.createObjectURL(blob), inline, file })
      track('card', stats.name, lang)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const canShareFile = card !== null && typeof navigator.canShare === 'function' && navigator.canShare({ files: [card.file] })

  return (
    <>
      <button
        type="button"
        onClick={make}
        disabled={busy}
        className="inline-flex cursor-pointer items-center gap-2.5 border-2 border-ink bg-ink px-5 py-3 font-mono text-sm text-paper transition-colors hover:bg-stamp hover:border-stamp disabled:opacity-60"
      >
        <ImageDown size={16} aria-hidden="true" />
        {t.card.make}
      </button>
      {failed && <span className="font-mono text-sm text-stamp">{t.card.failed}</span>}

      {card && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.card.title}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink/85 p-4"
          onClick={close}
        >
          <img
            src={card.inline}
            alt={`${stats.name}: ${stats.medianAge ?? ''}`}
            className="max-h-[72dvh] w-auto max-w-full animate-rise shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="font-mono text-xs text-paper/80">{t.card.hint}</p>
          <div className="flex flex-wrap justify-center gap-3" onClick={(e) => e.stopPropagation()}>
            {canShareFile && (
              <button
                type="button"
                onClick={() => void navigator.share({ files: [card.file], title: 'Name Age' }).catch(() => undefined)}
                className="inline-flex cursor-pointer items-center gap-2 bg-paper px-5 py-3 font-mono text-sm text-ink hover:bg-stamp hover:text-paper"
              >
                <Share2 size={16} aria-hidden="true" />
                {t.card.shareNative}
              </button>
            )}
            <a
              href={card.url}
              download={card.file.name}
              className="inline-flex items-center gap-2 bg-paper px-5 py-3 font-mono text-sm text-ink hover:bg-stamp hover:text-paper"
            >
              <Download size={16} aria-hidden="true" />
              {t.card.download}
            </a>
            <button
              type="button"
              onClick={close}
              className="inline-flex cursor-pointer items-center gap-2 border-2 border-paper px-5 py-3 font-mono text-sm text-paper hover:bg-paper hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
              {t.card.close}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
