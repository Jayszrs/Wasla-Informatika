import { ServerTranslation } from '@/frontend/components/server-translation'
import { notFound } from 'next/navigation'
import { postBySlug, projectBySlug } from '@/backend/cms'
import { Content, MediaImage, CTA, TextLink } from '@/frontend/components/ui'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { projectGalleryImages, seoImageSource } from '@/shared/media'
import { ProjectGallery } from '@/frontend/components/project-gallery'
import { showcases, showcaseArticleSlug } from '@/shared/showcase'
import { Icon } from '@/frontend/components/icons'
import { getLocale } from '@/frontend/lib/locale'
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props) {
  const p = await postBySlug((await params).slug)
  if (!p) return {}
  const meta = await localizedPageMeta(p.seo?.title || p.title, p.seo?.description || p.excerpt, `/insights/${p.slug}`, seoImageSource(p.seo?.image))
  return { ...meta, openGraph: { ...meta.openGraph, type: 'article' as const, publishedTime: p.publishedAt } }
}
export default async function Page({ params }: Props) {
  const locale = await getLocale()
  const p = await postBySlug((await params).slug); if (!p) notFound()
  const assignment = showcases.find(project => showcaseArticleSlug(project.slug) === p.slug)
  const work = assignment && await projectBySlug(assignment.slug)
  const screens = work ? projectGalleryImages(work.gallery).slice(1, 4) : []
  return <ServerTranslation><>
    <div className="wrap">
      <header className="article-header">
        <TextLink href="/insights">Kembali ke insights</TextLink>
        <p className="heading-icon"><Icon name="article" size={18}/>{p.category} · {new Date(p.publishedAt).toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })}{p.author && typeof p.author === 'object' && ` · ${p.author.name}`}</p>
        <h1>{p.title}</h1>
      </header>
      <article className="article-content">
        {p.image && <div className="detail-visual project-detail-cover"><MediaImage media={p.image}/></div>}
        <p className="prose">{p.excerpt}</p>
        <Content data={p.content}/>
        {work && <TextLink href={`/portofolio/${work.slug}#project-gallery-title`}>Lihat galeri project</TextLink>}
        <ProjectGallery images={screens}/>
      </article>
    </div>
    <CTA title="Ada ide yang ingin Anda diskusikan?"/>
  </></ServerTranslation>
}
