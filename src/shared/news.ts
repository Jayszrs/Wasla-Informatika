export const newsRefreshSeconds = 300

export type NewsCategory = 'tech' | 'ai' | 'general'

export type NewsHeadline = {
  title: string
  url: string
  publisher: string
  publishedAt: string
  image?: string
}

export type NewsFeed = { id: NewsCategory; items: NewsHeadline[] }
