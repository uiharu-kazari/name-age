// GET /?n=Linda — serves the same static page, with the link-preview text rewritten
// for that name ("Linda sounds 73"), so a shared link says what it shows.
// GET /?play=1 does the same for the game.
// Anything unexpected falls back to the untouched page.
import { cleanName, shardKey, type Meta, type Shard } from '../src/lib/data'
import { computeStats } from '../src/lib/stats'

interface Env {
  ASSETS: { fetch(input: string | URL): Promise<Response> }
}

interface Rewritable {
  setAttribute(name: string, value: string): void
  setInnerContent(text: string): void
}

declare const HTMLRewriter: new () => {
  on(selector: string, handler: { element(el: Rewritable): void }): InstanceType<typeof HTMLRewriter>
  transform(res: Response): Response
}

interface Context {
  request: Request
  env: Env
  next(): Promise<Response>
}

export const onRequestGet = async ({ request, env, next }: Context) => {
  const page = await next()
  try {
    const url = new URL(request.url)
    const name = cleanName(url.searchParams.get('n') ?? '')
    const isHtml = (page.headers.get('content-type') ?? '').includes('text/html')
    if (!isHtml || page.status !== 200) return page
    const zh = url.searchParams.get('lang') === 'zh'
    const content = (value: string) => ({ element: (el: Rewritable) => el.setAttribute('content', value) })
    const rewrite = (title: string, description: string) =>
      new HTMLRewriter()
        .on('title', { element: (el) => el.setInnerContent(title) })
        .on('meta[property="og:title"]', content(title))
        .on('meta[property="og:description"]', content(description))
        .on('meta[name="description"]', content(description))
        .transform(page)

    // a shared score link opens the game
    if (url.searchParams.has('play')) {
      return zh
        ? rewrite(
            '哪个英文名更老？ · Name Age',
            '10 组英文名，每组选出听起来年纪更大的那个。年龄来自美国 145 年的出生记录。',
          )
        : rewrite(
            'Which name is older? · Name Age',
            'Ten pairs of first names. Pick the one that sounds older. The ages come from 145 years of US birth records.',
          )
    }
    if (name.length < 2) return page

    const [metaRes, shardRes] = await Promise.all([
      env.ASSETS.fetch(new URL('/data/meta.json', url)),
      env.ASSETS.fetch(new URL(`/data/n/${shardKey(name)}.json`, url)),
    ])
    const shardIsJson = (shardRes.headers.get('content-type') ?? '').includes('json')
    if (!metaRes.ok || !shardRes.ok || !shardIsJson) return page
    const record = ((await shardRes.json()) as Shard)[name]
    if (!record) return page
    const stats = computeStats(name, record, (await metaRes.json()) as Meta)
    if (stats.medianAge === null) return page

    const title = zh
      ? `${name} 听起来 ${stats.medianAge} 岁 · Name Age`
      : `${name} sounds ${stats.medianAge} · Name Age`
    const description = zh
      ? `在美国出生、如今在世的 ${name}，年龄中位数是 ${stats.medianAge} 岁，最流行的一年是 ${stats.peakYear} 年。你的英文名听起来几岁？`
      : `The typical living ${name} is ${stats.medianAge}; the name peaked in ${stats.peakYear}. Worked out from 145 years of US birth records. How old does your name sound?`
    return rewrite(title, description)
  } catch {
    return page
  }
}
