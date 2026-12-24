import { getNews } from '@/backend/news-feed'

export async function GET() {
  const feeds = await getNews()
  return Response.json(feeds, { headers: { 'Cache-Control': 'no-store' } })
}
