import 'server-only'
import { unstable_cache } from 'next/cache'
import { z } from 'zod'

const rest = 'https://api.linkedin.com/rest/'
const version = '202609'
const postURN = z.string().regex(/^urn:li:(?:ugcPost|share):[0-9]+$/)
const imageURN = z.string().regex(/^urn:li:image:[\w-]+$/)
const media = z.object({ id: z.string().optional(), title: z.string().optional(), altText: z.string().optional() })
const post = z.object({
  id: postURN,
  lifecycleState: z.string(),
  visibility: z.string(),
  commentary: z.string().optional(),
  publishedAt: z.number().optional(),
  createdAt: z.number().optional(),
  reshareContext: z.object({ parent: postURN }).optional(),
  content: z.object({
    media: media.optional(),
    multiImage: z.object({ images: z.array(media) }).optional(),
    article: z.object({ title: z.string().optional(), description: z.string().optional(), thumbnail: z.string().optional() }).optional(),
  }).optional(),
})
const opportunities = /\b(lowongan|loker|magang|internship|intern|vacancy|vacancies|hiring|rekrutmen|recruitment|career|karier|job openings?|job opportunities|we are hiring|walk.in interview|kesempatan kerja|open recruitment|fresh graduate)\b/i
const plainText = (text?: string) => text?.replace(/@\[([^\]]+)\]\(urn:li:[^)]+\)/g, '$1').replace(/\\([{}@\[\]()<>#*_])/g, '$1').trim() || ''

export type LinkedInRepost = {
  url: string
  title: string
  commentary: string
  originalText: string
  publishedAt: string
  image?: { url: string; alt: string }
}

async function request(path: string, token: string) {
  const response = await fetch(rest + path, {
    headers: { Authorization: `Bearer ${token}`, 'LinkedIn-Version': version, 'X-Restli-Protocol-Version': '2.0.0' },
    signal: AbortSignal.timeout(3500),
    cache: 'no-store',
    redirect: 'error',
  })
  if (!response.ok) throw Error(`LinkedIn API returned ${response.status}`)
  return response.json() as Promise<unknown>
}

async function openPost(urn: string, token: string) {
  try {
    const result = post.safeParse(await request('posts/' + encodeURIComponent(urn), token))
    if (result.success && result.data.visibility === 'PUBLIC' && result.data.lifecycleState === 'PUBLISHED') return result.data
  } catch { /* The original author can limit access to their post. */ }
}

async function postImage(id: string | undefined, alt: string, token: string) {
  if (!imageURN.safeParse(id).success) return
  try {
    const data = z.object({ downloadUrl: z.url(), status: z.literal('AVAILABLE') }).parse(await request('images/' + encodeURIComponent(id!), token))
    const url = new URL(data.downloadUrl)
    if (url.protocol === 'https:' && url.hostname.endsWith('.licdn.com')) return { url: url.href, alt }
  } catch { /* Some images belong to the original author and may be unavailable to the app. */ }
}

const cachedReposts = unstable_cache(async (author: string): Promise<LinkedInRepost[]> => {
  const token = process.env.WASLA_LINKEDIN_ACCESS_TOKEN!
  const params = new URLSearchParams({ q: 'author', author, count: '24', sortBy: 'LAST_MODIFIED' })
  const result = z.object({ elements: z.array(z.unknown()) }).parse(await request('posts?' + params, token))
  const reposts = result.elements.flatMap(item => {
    const parsed = post.safeParse(item)
    return parsed.success && parsed.data.reshareContext && parsed.data.lifecycleState === 'PUBLISHED' && parsed.data.visibility === 'PUBLIC' ? [parsed.data] : []
  }).slice(0, 12)
  const originals = new Map<string, ReturnType<typeof openPost>>()
  const prepared = await Promise.all(reposts.map(async item => {
    const parent = item.reshareContext!.parent
    if (!originals.has(parent)) originals.set(parent, openPost(parent, token))
    const original = await originals.get(parent)
    const commentary = plainText(item.commentary)
    const article = original?.content?.article
    const originalText = [plainText(original?.commentary), plainText(article?.description)].filter(Boolean).join('\n\n')
    const firstLine = [commentary, originalText].find(Boolean)?.split('\n').find(line => line.trim())
    const title = plainText(article?.title) || firstLine?.trim().slice(0, 118)
    const published = item.publishedAt ?? item.createdAt
    if (!published || !title || !opportunities.test([title, commentary, originalText].join(' '))) return
    const media = original?.content?.multiImage?.images[0] ?? original?.content?.media
    return { parent, id: item.id, published, title, commentary, originalText, imageId: media?.id ?? article?.thumbnail, alt: media?.altText ?? media?.title ?? '' }
  }))
  const unique = new Map<string, NonNullable<typeof prepared[number]>>()
  for (const item of prepared) if (item && !unique.has(item.parent)) unique.set(item.parent, item)
  return Promise.all([...unique.values()].sort((a, b) => b.published - a.published).slice(0, 6).map(async item => ({
    url: `https://www.linkedin.com/feed/update/${item.id}/`,
    title: item.title,
    commentary: item.commentary,
    originalText: item.originalText,
    publishedAt: new Date(item.published).toISOString(),
    image: await postImage(item.imageId, item.alt, token),
  })))
}, ['wasla-linkedin-reposts-v1'], { revalidate: 900 })

export async function getLinkedInReposts(): Promise<LinkedInRepost[]> {
  const author = process.env.WASLA_LINKEDIN_AUTHOR_URN?.trim()
  if (!process.env.WASLA_LINKEDIN_ACCESS_TOKEN || !author || !/^urn:li:person:[\w-]+$/.test(author)) return []
  try { return await cachedReposts(author) }
  catch (error) {
    console.warn('Career feed unavailable:', error instanceof Error && /^LinkedIn API returned \d+$/.test(error.message) ? error.message : 'request failed')
    return []
  }
}
