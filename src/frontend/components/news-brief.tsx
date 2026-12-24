import { getNews } from '@/backend/news-feed'
import type { Locale } from '@/shared/i18n'
import { NewsFeedView } from './news-feed-view'

export async function NewsBrief({ locale }: { locale: Locale }) {
  return <NewsFeedView locale={locale} initialFeeds={await getNews()}/>
}
