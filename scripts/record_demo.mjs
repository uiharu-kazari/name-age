// Records a real session on the live site as numbered JPEG frames with timestamps.
// Captions are drawn by a bar injected into the page; nothing on the page is faked.
//
//   npm i playwright-core   (uses the Chrome already installed; no browser download)
//   node scripts/record_demo.mjs
//   then join the frames with ffmpeg's concat demuxer, using the times in frames.json
import { chromium } from 'playwright-core'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'

const OUT = new URL('./frames/', import.meta.url).pathname
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

await page.goto('https://nameage.pages.dev/?src=selftest&lang=en', { waitUntil: 'networkidle' })
await page.addStyleTag({
  content: `
  #cap{position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#1c1a16;color:#f4eee1;
    font:500 21px/1.35 'IBM Plex Mono',ui-monospace,monospace;padding:15px 28px 16px;min-height:28px}
  #cur{position:fixed;z-index:100000;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;
    background:rgba(197,49,29,.35);border:2px solid #c5311d;pointer-events:none;left:-50px;top:-50px}
  body{padding-bottom:60px}`,
})
await page.evaluate(() => {
  const cap = document.createElement('div')
  cap.id = 'cap'
  const cur = document.createElement('div')
  cur.id = 'cur'
  document.body.append(cap, cur)
  document.addEventListener('mousemove', (e) => {
    cur.style.left = `${e.clientX}px`
    cur.style.top = `${e.clientY}px`
  }, true)
})
const cap = (text) => page.evaluate((t) => { document.getElementById('cap').textContent = t }, text)
const scrollTo = async (selector, offset = 120) => {
  await page.evaluate(([sel, off]) => {
    const el = document.querySelector(sel)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' })
  }, [selector, offset])
  await sleep(900)
}
const moveTo = async (locator) => {
  const box = await locator.boundingBox()
  if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 14 })
  await sleep(250)
}

// frame capture loop
const frames = []
let recording = true
const start = Date.now()
const loop = (async () => {
  let n = 0
  while (recording) {
    const file = `f${String(n).padStart(5, '0')}.jpg`
    const t = Date.now() - start
    try {
      await page.screenshot({ path: OUT + file, type: 'jpeg', quality: 88 })
      frames.push([file, t])
      n++
    } catch {
      await sleep(30)
    }
  }
})()

// 1. the idea
await cap('Every first name has an age. If you did not grow up in the US, you cannot hear it.')
await sleep(4200)

// 2. type a name
const field = page.locator('form input[name="name"]')
await moveTo(field)
await field.click()
await cap('Type a first name.')
await page.keyboard.type('Jennifer', { delay: 150 })
await sleep(1600)
await cap('Jennifer sounds 47: the middle age of the US-born Jennifers alive today.')
await sleep(4200)

// 3. how the number is made
const how = page.locator('details summary').first()
await moveTo(how)
await how.click()
await cap('Not an AI guess. 145 years of US birth records and the official life table.')
await sleep(1200)
await scrollTo('details', 150)
await sleep(4300)

// 4. chart
await scrollTo('main svg', 110)
await cap('Babies named Jennifer each year, and how many of them are still alive.')
await page.mouse.move(520, 380, { steps: 20 })
await page.mouse.move(760, 360, { steps: 30 })
await sleep(3600)

// 5. does it fit you
const year = page.locator('input[inputmode="numeric"]')
await scrollTo('input[inputmode="numeric"]', 200)
await moveTo(year)
await year.click()
await cap('Enter your birth year to see whether the name fits you.')
await page.keyboard.type('1998', { delay: 220 })
await sleep(2200)
await cap('And what Americans your age are actually called.')
await sleep(3600)

// 6. the optional AI note
await scrollTo('#ai-note', 140)
const ask = page.locator('#ai-note button').first()
await moveTo(ask)
await cap('One optional note from an open model on Nebius Token Factory.')
await ask.click()
await page.locator('#ai-note p.italic').waitFor({ timeout: 20000 }).catch(() => {})
await sleep(900)
await cap('It is labelled as AI, with the model name and its measured response time.')
await sleep(4600)

// 7. the game
await scrollTo('#game', 90)
await cap('Then a game: which name sounds older? Ten pairs, same computed ages.')
await sleep(1500)
const ages = new Map((await (await fetch('https://nameage.pages.dev/data/game.json')).json()).names)
for (let i = 0; i < 2; i++) {
  const options = page.locator('#game button[aria-label$="sounds older"]')
  // the player in this recording knows the answers: pick the older name
  const labels = await options.evaluateAll((els) => els.map((el) => el.getAttribute('aria-label').replace(' sounds older', '')))
  const pick = options.nth(ages.get(labels[0]) > ages.get(labels[1]) ? 0 : 1)
  await moveTo(pick)
  await pick.click()
  await sleep(2600)
  const next = page.locator('#game button', { hasText: 'Next pair' })
  await moveTo(next)
  await next.click()
  await sleep(700)
}
await sleep(600)

// 8. Chinese, for English learners
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await sleep(900)
const zh = page.locator('button', { hasText: '中文' })
await moveTo(zh)
await zh.click()
await cap('Also in Chinese, for English learners choosing an English name.')
await sleep(1200)
await field.click({ clickCount: 3 })
await page.keyboard.type('Cherry', { delay: 150 })
await sleep(4200)
await cap('Built in one day from an empty folder.  nameage.pages.dev')
await sleep(3800)

recording = false
await loop
writeFileSync(OUT + 'frames.json', JSON.stringify(frames))
console.log(`${frames.length} frames over ${((Date.now() - start) / 1000).toFixed(1)} s`)
await browser.close()
