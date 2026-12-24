import 'server-only'
import { unstable_cache } from 'next/cache'
import { XMLParser } from 'fast-xml-parser'
import { newsRefreshSeconds, type NewsCategory, type NewsFeed, type NewsHeadline } from '@/shared/news'

const sources = [
  { id: 'tech', name: 'ANTARA', url: 'https://www.antaranews.com/rss/tekno.xml', host: 'www.antaranews.com' },
  { id: 'tech', name: 'detikINET', url: 'https://inet.detik.com/rss', host: 'inet.detik.com' },
  { id: 'ai', name: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed', host: 'www.technologyreview.com' },
  { id: 'general', name: 'ANTARA', url: 'https://www.antaranews.com/rss/terkini.xml', host: 'www.antaranews.com' },
] as const
const categories: NewsCategory[] = ['tech', 'ai', 'general']

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  processEntities: { enabled: true, maxEntitySize: 24, maxTotalExpansions: 5000 },
  isArray: (_, path) => path === 'rss.channel.item',
})

type FeedImage = { '@_url'?: unknown }
type Entry = { title?: unknown; link?: unknown; pubDate?: unknown; 'media:content'?: FeedImage | FeedImage[]; enclosure?: FeedImage }
const imagePaths = new Map([
  ['img.antaranews.com', '/cache/'],
  ['wp.technologyreview.com', '/wp-content/uploads/'],
  ['akcdn.detik.net.id', '/community/media/visual/'],
])
const namedEntities: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…',
}

function decodeTitle(value: string) {
  const decode = (text: string) => text.replace(/&(?:#(x[\da-f]{1,6}|\d{1,7})|([a-z]+));/gi, (match, numeric, name) => {
    if (!numeric) return namedEntities[name.toLowerCase()] ?? match
    const hexadecimal = numeric[0].toLowerCase() === 'x'
    const point = Number.parseInt(hexadecimal ? numeric.slice(1) : numeric, hexadecimal ? 16 : 10)
    return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : match
  })
  return decode(decode(value)).replace(/<\/?[a-z][^>]*>/gi, '').replace(/\s+/g, ' ').trim()
}

function publisherImage(value: unknown) {
  if (typeof value !== 'string') return
  try {
    const url = new URL(value.replaceAll('&amp;', '&'))
    const path = imagePaths.get(url.hostname)
    if (url.protocol === 'https:' && path && url.pathname.startsWith(path) && !url.port && !url.username && !url.password) return url.href
  } catch { /* Some entries have no usable preview image. */ }
}

async function articleImage(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3500), redirect: 'error', cache: 'no-store' })
    if (!res.ok || !res.body) return
    const reader = res.body.getReader()
    const decode = new TextDecoder()
    let head = ''
    try {
      while (head.length < 96_000) {
        const { done, value } = await reader.read()
        if (done) break
        head += decode.decode(value, { stream: true })
        if (head.includes('</head>')) break
      }
    } finally { await reader.cancel().catch(() => {}) }
    const tag = head.match(/<meta\b[^>]*\bproperty=["']og:image["'][^>]*>/i)?.[0]
    return publisherImage(tag?.match(/\bcontent=["']([^"']+)["']/i)?.[1])
  } catch { /* Headlines are still useful while an image is unavailable. */ }
}

function headline(item: Entry, source: typeof sources[number]): NewsHeadline[] {
  if (typeof item?.title !== 'string' || typeof item.link !== 'string' || typeof item.pubDate !== 'string') return []
  const timestamp = Date.parse(item.pubDate)
  const title = decodeTitle(item.title)
  if (!Number.isFinite(timestamp) || !title) return []
  try {
    const url = new URL(item.link)
    if (url.protocol !== 'https:' || url.hostname !== source.host || url.username || url.password || url.port) return []
    const media = Array.isArray(item['media:content']) ? item['media:content'][0] : item['media:content']
    const image = publisherImage(media?.['@_url']) ?? publisherImage(item.enclosure?.['@_url'])
    return [{ title, url: url.origin + url.pathname, publisher: source.name, publishedAt: new Date(timestamp).toISOString(), image }]
  } catch { return [] }
}

const readFeed = unstable_cache(async (source: typeof sources[number]) => {
  const response = await fetch(source.url, { signal: AbortSignal.timeout(4500), redirect: 'error', cache: 'no-store' })
  if (!response.ok) throw Error(`RSS status ${response.status}`)
  const xml = await response.text()
  if (xml.length > 524_288 || /<!DOCTYPE\b/i.test(xml)) throw Error('Invalid RSS')
  const entries: unknown = parser.parse(xml)?.rss?.channel?.item
  if (!Array.isArray(entries)) throw Error('Missing RSS items')
  const items = entries.flatMap(item => headline(item, source)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  if (source.id !== 'ai') return items
  return Promise.all(items.slice(0, 4).map(async item => ({ ...item, image: item.image ?? await articleImage(item.url) })))
}, ['wasla-news-v3'], { revalidate: newsRefreshSeconds })

export async function getNews(): Promise<NewsFeed[]> {
  const results = await Promise.allSettled(sources.map(source => readFeed(source)))
  const seen = new Set<string>()
  return categories.map(id => {
    const items: NewsHeadline[] = []
    const candidates = results.flatMap((result, index) => result.status === 'fulfilled' && sources[index].id === id ? result.value : [])
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    for (const article of candidates) {
      if (seen.has(article.url)) continue
      seen.add(article.url)
      items.push(article)
      if (items.length === 4) break
    }
    return { id, items }
  })
}
