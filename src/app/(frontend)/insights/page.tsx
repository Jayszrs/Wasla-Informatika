import { Suspense } from 'react'
import { ServerTranslation } from '@/frontend/components/server-translation'
import { getPosts } from '@/backend/cms'
import { PageIntro, CTA, ButtonLink } from '@/frontend/components/ui'
import { PostListing } from '@/frontend/components/listings'
import { NewsBrief } from '@/frontend/components/news-brief'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { getLocale } from '@/frontend/lib/locale'

export async function generateMetadata() {
  const en = await getLocale() === 'en'
  return localizedPageMeta(en ? 'Articles & Technology News' : 'Artikel & Berita Teknologi', en ? 'Read Wasla’s digital project case studies and the latest technology and AI news from original publishers.' : 'Baca studi kasus project digital Wasla dan berita terkini seputar teknologi dan AI dari penerbit aslinya.', '/insights')
}

export default async function Page() {
  const [{ docs }, locale] = await Promise.all([getPosts(), getLocale()])
  return <>
    <ServerTranslation><PageIntro photo="insights" title="Artikel" copy="Catatan tentang teknologi, desain, dan cara membuat keputusan digital yang lebih terarah."><ButtonLink href="/cara-membuat-website">Baca cara membuat website</ButtonLink></PageIntro></ServerTranslation>
    <Suspense fallback={null}><NewsBrief locale={locale}/></Suspense>
    <section className="wrap page-content" aria-labelledby="wasla-articles"><h2 id="wasla-articles">{locale === 'en' ? 'Wasla articles' : 'Artikel Wasla'}</h2><PostListing posts={docs}/></section>
    <CTA/>
  </>
}
