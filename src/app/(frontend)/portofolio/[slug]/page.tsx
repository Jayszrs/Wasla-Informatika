import { ServerTranslation } from '@/frontend/components/server-translation'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { postBySlug, projectBySlug } from '@/backend/cms'
import { Arrow, categoryIcon, Icon } from '@/frontend/components/icons'
import { ProjectImage, CTA, TextLink } from '@/frontend/components/ui'
import { ProjectGallery } from '@/frontend/components/project-gallery'
import { StructuredData } from '@/frontend/components/structured-data'
import { getLocale } from '@/frontend/lib/locale'
import { bekasiWebsiteProjects, bekasiWebsiteSEO, localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { projectGalleryImages, seoImageSource } from '@/shared/media'
import { showcaseArticleSlug, showcaseSlugs } from '@/shared/showcase'
import { indonesiaIT } from '@/shared/it-service-area'
import { localizedPath, translate } from '@/shared/i18n'
import styles from './case-hero.module.css'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const project = await projectBySlug((await params).slug)
  return project ? localizedPageMeta(project.seo?.title || project.title, project.seo?.description || project.excerpt, '/portofolio/' + project.slug,
    seoImageSource(project.seo?.image) ?? seoImageSource(project.thumbnail) ?? projectGalleryImages(project.gallery)[0]?.src) : {}
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const [project, post, locale] = await Promise.all([projectBySlug(slug), showcaseSlugs.has(slug) ? postBySlug(showcaseArticleSlug(slug)) : null, getLocale()])
  if (!project) notFound()
  const gallery = projectGalleryImages(project.gallery)
  const thumbnail = typeof project.thumbnail === 'object' ? project.thumbnail : null
  const cover = seoImageSource(thumbnail)
  const wide = gallery.find(item => item.width >= item.height)
  const mainImage = cover ?? wide?.src ?? gallery[0]?.src
  const phone = gallery.find(item => item.height > item.width * 1.25 && item.src !== mainImage)
  const profileURL = new URL(localizedPath('/portofolio/' + slug, locale), siteURL()).href
  const en = locale === 'en'
  const palette = project.visual || (/sekolah|pendidikan|portal/i.test(project.category) ? 'editorial' : /commerce|katalog|company/i.test(project.category) ? 'commerce' : 'platform')
  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [{
      '@type': 'CreativeWork', '@id': profileURL + '#project', url: profileURL,
      name: translate(project.title, locale), description: translate(project.excerpt, locale),
      creator: { '@id': siteURL() + '/#organization' }, dateModified: project.updatedAt,
      ...(mainImage ? { image: new URL(mainImage, siteURL()).href } : {}),
    }, {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Beranda', item: new URL(localizedPath('/', locale), siteURL()).href },
        { '@type': 'ListItem', position: 2, name: en ? 'Portfolio' : 'Portofolio', item: new URL(localizedPath('/portofolio', locale), siteURL()).href },
        { '@type': 'ListItem', position: 3, name: translate(project.title, locale), item: profileURL },
      ],
    }] }}/>
    <section className={styles.hero} data-cover-header data-palette={palette} aria-labelledby="project-name">
      {mainImage && <div className={styles.backdrop} aria-hidden="true">
        <Image src={mainImage} fill alt="" sizes="(max-width: 820px) 90vw, 55vw"/>
      </div>}
      <div className={`wrap ${styles.canvas}`}>
        <div className={styles.copy}>
          <Link className={styles.back} href="/portofolio"><Arrow/>{en ? 'All projects' : 'Semua proyek'}</Link>
          <h1 id="project-name">{project.title}</h1>
          <p>{project.excerpt}</p>
        </div>
        {mainImage ? <figure className={styles.media} data-mobile={Boolean(phone)}>
          <div className={styles.screen}>
            <Image src={mainImage} fill alt={cover ? thumbnail?.alt || project.title : wide?.alt || gallery[0]?.alt || project.title}
              sizes="(max-width: 820px) 90vw, 55vw" fetchPriority="high" loading="eager"/>
          </div>
          {phone && <div className={styles.phone} aria-hidden="true"><Image src={phone.src} fill alt="" sizes="(max-width: 820px) 23vw, 12vw"/></div>}
        </figure> : project.isConcept && <div className={styles.concept}><ProjectImage project={project}/></div>}
      </div>
    </section>
    <section className="wrap page-content">
      {project.isConcept && <p className="concept-disclosure"><strong>Konsep eksplorasi.</strong> Demonstrasi desain orisinal oleh Wasla.</p>}
      <div className="detail-grid">
        <aside className="detail-sidebar">
          <div><strong><Icon name={categoryIcon(project.category)} size={16}/>Kategori</strong>{project.category}</div>
          {project.client && !project.isConcept && <div><strong><Icon name="team" size={16}/>Klien</strong>{project.client}</div>}
          {!!project.technologies?.length && <div><strong><Icon name="code" size={16}/>Teknologi</strong><div className="detail-tags">{project.technologies.map(t => <span key={t.id || t.name}>{t.name}</span>)}</div></div>}
          <div className="project-detail-links">
            {project.externalLink?.startsWith('https://') && <a className="text-link" href={project.externalLink} target="_blank" rel="noopener noreferrer"><Icon name="globe"/>Kunjungi website<Arrow diagonal/></a>}
            {post && <TextLink href={'/insights/' + post.slug}>Baca studi kasus</TextLink>}
            {!!gallery.length && <a className="text-link" href="#project-gallery-title"><Icon name="image"/>Lihat galeri project</a>}
          </div>
        </aside>
        <div className="detail-body">
          <section className={styles.story}><h2>{project.isConcept ? 'Pertanyaan desain.' : 'Tentang project.'}</h2><p>{project.challenge}</p></section>
          <section className={styles.story}><h2>Pendekatan solusi.</h2><p>{project.solution}</p></section>
          {project.results && <section className={styles.story}><h2>Hasil.</h2><p>{project.results}</p></section>}
          {!project.isConcept && bekasiWebsiteProjects.includes(project.slug) && <p><TextLink href={bekasiWebsiteSEO.path}>{bekasiWebsiteSEO.title}</TextLink></p>}
          <TextLink href="/kontak">Diskusikan proyek serupa</TextLink>
          <p><Link href={indonesiaIT.path}>{en ? 'IT services across Indonesia' : 'Layanan IT seluruh Indonesia'}</Link></p>
        </div>
      </div>
      <ProjectGallery images={gallery}/>
    </section>
    <CTA/>
  </></ServerTranslation>
}
