import type { Lang, Strings, Who } from './i18n'
import type { NameStats } from './stats'

const W = 1080
const H = 1440
const PAPER = '#f4eee1'
const INK = '#1c1a16'
const SOFT = '#5f584b'
const STAMP = '#c5311d'
const LIVING = '#1d5c58'
const SERIF = '"Fraunces Variable", "Songti SC", "Noto Serif SC", STSong, SimSun, Georgia, serif'
const MONO = '"IBM Plex Mono", Menlo, "PingFang SC", "Microsoft YaHei", monospace'
const SITE = 'nameage.pages.dev'

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  // break between words for Latin text and between characters for Chinese,
  // keeping Latin words and numbers whole inside Chinese sentences
  const units = /[\u4e00-\u9fff]/.test(text)
    ? (text.match(/[A-Za-z0-9'’-]+\s?|\s+|[^\s]/gu) ?? [])
    : text.split(/(?<=\s)/)
  const lines: string[] = []
  let line = ''
  for (const unit of units) {
    if (line && ctx.measureText(line + unit).width > maxWidth) {
      lines.push(line.trimEnd())
      line = unit.trimStart()
    } else line += unit
  }
  if (line.trim()) lines.push(line.trimEnd())
  return lines
}

function spaced(ctx: CanvasRenderingContext2D, px: number) {
  // letter-spacing on canvas is not available everywhere; skip it where missing
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`
}

/** Draw a 3:4 share image for one name and return it as a PNG blob. */
export async function renderCard(stats: NameStats, t: Strings, lang: Lang): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`400 100px "Fraunces Variable"`),
    document.fonts.load(`italic 400 100px "Fraunces Variable"`),
    document.fonts.load(`500 30px "IBM Plex Mono"`),
  ]).catch(() => undefined)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')

  // paper with ledger rules
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(28,26,22,0.05)'
  for (let y = 48; y < H; y += 48) ctx.fillRect(0, y, W, 2)

  // masthead
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = INK
  ctx.font = `620 84px ${SERIF}`
  ctx.fillText('Name', 72, 138)
  const nameWidth = ctx.measureText('Name ').width
  ctx.fillStyle = STAMP
  ctx.font = `italic 480 84px ${SERIF}`
  ctx.fillText('Age', 72 + nameWidth, 138)
  ctx.fillStyle = SOFT
  ctx.font = `400 28px ${MONO}`
  ctx.textAlign = 'right'
  ctx.fillText(SITE, W - 72, 132)
  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.fillRect(72, 176, W - 144, 3)

  // the name and its age
  ctx.fillStyle = SOFT
  ctx.font = `500 34px ${MONO}`
  spaced(ctx, 7)
  ctx.fillText(stats.name.toUpperCase(), 76, 262)
  spaced(ctx, 0)

  ctx.fillStyle = INK
  ctx.font = `380 430px ${SERIF}`
  spaced(ctx, -14)
  const ageText = stats.medianAge === null ? t.noAge : String(stats.medianAge)
  ctx.fillText(ageText, 56, 610)
  const ageWidth = ctx.measureText(ageText).width
  spaced(ctx, 0)

  ctx.fillStyle = SOFT
  ctx.font = `400 28px ${MONO}`
  ctx.fillText(
    stats.medianAge === null ? t.noAgeNote : `${t.yearsOld} · ${t.typicalAge(stats.name)}`,
    76,
    672,
  )

  // verdict stamp
  ctx.save()
  ctx.font = `500 34px ${MONO}`
  spaced(ctx, 6)
  const label = t.kind[stats.kind].toUpperCase()
  const stampW = ctx.measureText(label).width + 64
  const stampX = Math.min(W - 72 - stampW, Math.max(56 + ageWidth + 50, W - 72 - stampW - 20))
  ctx.translate(stampX, 396)
  ctx.rotate((-5 * Math.PI) / 180)
  ctx.strokeStyle = STAMP
  ctx.lineWidth = 4
  ctx.strokeRect(0, 0, stampW, 86)
  ctx.lineWidth = 2
  ctx.strokeRect(9, 9, stampW - 18, 68)
  ctx.fillStyle = STAMP
  ctx.fillText(label, 32, 56)
  ctx.restore()
  spaced(ctx, 0)

  // persona sentence
  if (stats.medianAge !== null) {
    const who: Who = stats.femaleShare >= 0.9 ? 'woman' : stats.femaleShare <= 0.1 ? 'man' : 'person'
    ctx.fillStyle = INK
    ctx.font = `440 50px ${SERIF}`
    wrap(ctx, t.persona(stats.name, stats.medianAge, who, stats.kind === 'rare'), W - 152)
      .slice(0, 3)
      .forEach((line, i) => ctx.fillText(line, 76, 770 + i * 66))
  }

  // births (outline) and the estimated living (solid)
  const top = 990
  const base = 1240
  const n = stats.births.length
  const max = Math.max(...stats.births, 1)
  const x = (i: number) => (i / (n - 1)) * W
  const y = (v: number) => base - (v / max) * (base - top)
  const trace = (vals: number[]) => {
    ctx.beginPath()
    ctx.moveTo(0, base)
    vals.forEach((v, i) => ctx.lineTo(x(i), y(v)))
    ctx.lineTo(W, base)
    ctx.closePath()
  }
  trace(stats.births)
  ctx.fillStyle = 'rgba(28,26,22,0.13)'
  ctx.fill()
  trace(stats.living)
  ctx.fillStyle = LIVING
  ctx.fill()
  ctx.beginPath()
  stats.births.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))))
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.fillRect(0, base, W, 3)

  ctx.font = `400 24px ${MONO}`
  ctx.fillStyle = SOFT
  for (let year = 1900; year <= stats.last; year += 20) {
    const px = x(year - stats.first)
    ctx.fillRect(px, base, 2, 10)
    ctx.textAlign = 'center'
    ctx.fillText(String(year), px, base + 40)
  }
  const peakX = x(stats.peakYear - stats.first)
  ctx.fillStyle = STAMP
  ctx.font = `500 26px ${MONO}`
  ctx.textAlign = peakX < 130 ? 'left' : peakX > W - 130 ? 'right' : 'center'
  ctx.fillText(`${t.peakMark.toUpperCase()} ${stats.peakYear}`, peakX, top - 18)
  ctx.fillRect(peakX - 1, top - 10, 3, 10)
  ctx.textAlign = 'left'

  // invitation
  ctx.fillStyle = INK
  ctx.font = `italic 440 46px ${SERIF}`
  ctx.fillText(lang === 'zh' ? '你的英文名，听起来几岁？' : 'How old does your name sound?', 72, 1350)
  ctx.fillStyle = STAMP
  ctx.font = `500 30px ${MONO}`
  ctx.fillText(`→ ${SITE}`, 74, 1400)

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('export failed'))), 'image/png'),
  )
}
