import { ServerTranslation } from '@/frontend/components/server-translation'
import { IntroPhoto } from '@/frontend/components/intro-photo'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { postBySlug, projectBySlug } from '@/backend/cms'
import { Content, MediaImage, CTA, TextLink } from '@/frontend/components/ui'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { projectGalleryImages, seoImageSource } from '@/shared/media'
import { ProjectGallery } from '@/frontend/components/project-gallery'
import { showcases, showcaseArticleSlug, showcaseArticleModified, showcaseDeveloper, showcaseDeveloperNote } from '@/shared/showcase'
import { Icon } from '@/frontend/components/icons'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPath, translate } from '@/shared/i18n'
import { StructuredData } from '@/frontend/components/structured-data'

const caseServices: Record<string, { slug: string; label: string }> = {
  'mahameru-baja-indonesia': { slug: 'website-development', label: 'Pengembangan website bisnis' },
  'siak-mutiara-hikmah': { slug: 'web-application', label: 'Pengembangan aplikasi web' },
  'surat-pengantar-digital-cimuning': { slug: 'custom-software', label: 'Pengembangan software custom' },
  'cbt-multi-sekolah': { slug: 'web-application', label: 'Pengembangan aplikasi web' },
  'istiqlal-bilingual-school': { slug: 'website-development', label: 'Pengembangan website sekolah' },
}

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props) {
  const p = await postBySlug((await params).slug)
  if (!p) return {}
  const picture = seoImageSource(p.seo?.image) || seoImageSource(p.image)
  const meta = await localizedPageMeta(p.seo?.title || p.title, p.seo?.description || p.excerpt, `/insights/${p.slug}`, picture)
  return { ...meta, openGraph: { ...meta.openGraph, type: 'article' as const, publishedTime: p.publishedAt, modifiedTime: showcaseArticleModified(p.slug, p.updatedAt) } }
}
export default async function Page({ params }: Props) {
  const locale = await getLocale()
  const p = await postBySlug((await params).slug); if (!p) notFound()
  const assignment = showcases.find(project => showcaseArticleSlug(project.slug) === p.slug)
  const work = assignment && await projectBySlug(assignment.slug)
  const screens = work ? projectGalleryImages(work.gallery).slice(1, 4) : []
  const developerNote = assignment && showcaseDeveloperNote(assignment.slug)
  const caseService = assignment && caseServices[assignment.slug]
  const url = (path: string) => new URL(localizedPath(path, locale), siteURL()).href
  const canonical = url(`/insights/${p.slug}`)
  const picture = seoImageSource(p.seo?.image) || seoImageSource(p.image)
  const heading = translate(p.title, locale)
  const person = typeof p.author === 'object' ? p.author?.name : undefined
  const publisher = { '@type': 'Organization', '@id': `${siteURL()}/#organization`, name: 'Wasla Informatika' }
  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'BlogPosting', '@id': `${canonical}#article`, headline: heading, description: translate(p.excerpt, locale), url: canonical, mainEntityOfPage: canonical,
        inLanguage: locale === 'en' ? 'en-US' : 'id-ID', datePublished: p.publishedAt, dateModified: showcaseArticleModified(p.slug, p.updatedAt),
        publisher, author: person ? { '@type': 'Person', name: person } : publisher,
        ...(picture && { image: new URL(picture, siteURL()).href }),
        ...(work && { about: { '@type': 'CreativeWork', name: work.title, url: url(`/portofolio/${work.slug}`) } }),
        ...(developerNote && { mentions: { '@type': 'Person', name: showcaseDeveloper.name, url: url(showcaseDeveloper.path) } }),
      },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: translate('Beranda', locale), item: url('/') },
        { '@type': 'ListItem', position: 2, name: translate('Artikel', locale), item: url('/insights') },
        { '@type': 'ListItem', position: 3, name: heading, item: canonical },
      ] },
    ] }}/>
    <div className="page-intro editorial-intro">
      <IntroPhoto name="insights"/>
      <header className="wrap article-header">
        <TextLink href="/insights">Kembali ke insights</TextLink>
        <p className="heading-icon"><Icon name="article" size={18}/>{p.category} · {new Date(p.publishedAt).toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })} · {person || 'Wasla Informatika'}</p>
        <h1>{p.title}</h1>
      </header>
    </div>
    <div className="wrap">
      <article className="article-content">
        {p.image && <div className="detail-visual project-detail-cover"><MediaImage media={p.image}/></div>}
        <p className="prose">{p.excerpt}</p>
        {developerNote && <p className="prose project-credit"><Link href={showcaseDeveloper.path}>{showcaseDeveloper.name}</Link> {developerNote[locale === 'en' ? 1 : 0]}</p>}
        <Content data={p.content}/>
        {work && <div className="article-related">
          <TextLink href={`/portofolio/${work.slug}#project-gallery-title`}>Lihat galeri project</TextLink>
          {caseService && <TextLink href={`/layanan/${caseService.slug}`}>{caseService.label}</TextLink>}
        </div>}
        <ProjectGallery images={screens}/>
      </article>
    </div>
    <CTA title="Ada ide yang ingin Anda diskusikan?"/>
  </></ServerTranslation>
}
