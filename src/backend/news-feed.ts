import 'server-only'
import { unstable_cache } from 'next/cache'
import { XMLParser } from 'fast-xml-parser'

const sources = [
  { id: 'tech', name: 'ANTARA', url: 'https://www.antaranews.com/rss/tekno.xml', host: 'www.antaranews.com' },
  { id: 'ai', name: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed', host: 'www.technologyreview.com' },
  { id: 'general', name: 'ANTARA', url: 'https://www.antaranews.com/rss/terkini.xml', host: 'www.antaranews.com' },
] as const

const parser = new XMLParser({
  ignoreAttributes: false,
  parseTagValue: false,
  processEntities: { enabled: true, maxEntitySize: 24, maxTotalExpansions: 5000 },
  isArray: (_, path) => path === 'rss.channel.item',
})

type FeedImage = { '@_url'?: unknown }
type Entry = { title?: unknown; link?: unknown; pubDate?: unknown; 'media:content'?: FeedImage | FeedImage[]; enclosure?: FeedImage }
type Headline = { title: string; url: string; publishedAt: string; image?: string }
const imagePaths = new Map([['img.antaranews.com', '/cache/'], ['wp.technologyreview.com', '/wp-content/uploads/']])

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

function headline(item: Entry, host: string): Headline[] {
  if (typeof item?.title !== 'string' || typeof item.link !== 'string' || typeof item.pubDate !== 'string') return []
  const timestamp = Date.parse(item.pubDate)
  const title = item.title.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  if (!Number.isFinite(timestamp) || !title) return []
  try {
    const url = new URL(item.link)
    if (url.protocol !== 'https:' || url.hostname !== host || url.username || url.password || url.port) return []
    const media = Array.isArray(item['media:content']) ? item['media:content'][0] : item['media:content']
    const image = publisherImage(media?.['@_url']) ?? publisherImage(item.enclosure?.['@_url'])
    return [{ title, url: url.origin + url.pathname, publishedAt: new Date(timestamp).toISOString(), image }]
  } catch { return [] }
}

const readFeed = unstable_cache(async (id: typeof sources[number]['id']) => {
  const source = sources.find(item => item.id === id)!
  const response = await fetch(source.url, { signal: AbortSignal.timeout(4500), redirect: 'error', cache: 'no-store' })
  if (!response.ok) throw Error(`RSS status ${response.status}`)
  const xml = await response.text()
  if (xml.length > 524_288 || /<!DOCTYPE\b/i.test(xml)) throw Error('Invalid RSS')
  const entries: unknown = parser.parse(xml)?.rss?.channel?.item
  if (!Array.isArray(entries)) throw Error('Missing RSS items')
  const items = entries.flatMap(item => headline(item, source.host)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  if (id !== 'ai') return items
  return Promise.all(items.slice(0, 4).map(async item => ({ ...item, image: item.image ?? await articleImage(item.url) })))
}, ['wasla-news-v2'], { revalidate: 1800 })

export async function getNews() {
  const results = await Promise.allSettled(sources.map(source => readFeed(source.id)))
  const seen = new Set<string>()
  return sources.map(({ id, name }, index) => {
    const result = results[index]
    const items: Headline[] = []
    if (result.status === 'fulfilled') {
      for (const article of result.value) {
        if (seen.has(article.url)) continue
        seen.add(article.url)
        items.push(article)
        if (items.length === 4) break
      }
    }
    return { id, name, items }
  })
}
