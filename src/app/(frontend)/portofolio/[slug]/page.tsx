import { ServerTranslation } from '@/frontend/components/server-translation'
import { notFound } from 'next/navigation'
import { postBySlug, projectBySlug } from '@/backend/cms'
import { Arrow, categoryIcon, Icon } from '@/frontend/components/icons'
import { PageIntro, ProjectImage, CTA, TextLink } from '@/frontend/components/ui'
import { ProjectGallery } from '@/frontend/components/project-gallery'
import { bekasiWebsiteProjects, bekasiWebsiteSEO, localizedPageMeta } from '@/frontend/lib/seo'
import { projectGalleryImages, seoImageSource } from '@/shared/media'
import { showcaseArticleSlug, showcaseSlugs } from '@/shared/showcase'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const project = await projectBySlug((await params).slug)
  return project ? localizedPageMeta(project.seo?.title || project.title, project.seo?.description || project.excerpt, '/portofolio/' + project.slug, seoImageSource(project.seo?.image)) : {}
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const [project, post] = await Promise.all([projectBySlug(slug), showcaseSlugs.has(slug) ? postBySlug(showcaseArticleSlug(slug)) : null])
  if (!project) notFound()
  const gallery = projectGalleryImages(project.gallery)
  return <ServerTranslation><>
    <PageIntro title={project.title} copy={project.excerpt} icon={categoryIcon(project.category)}/>
    <section className="wrap page-content">
      {project.isConcept && <p className="concept-disclosure"><strong>Konsep eksplorasi.</strong> Demonstrasi desain orisinal oleh Wasla.</p>}
      <div className="detail-visual project-detail-cover"><ProjectImage project={project} priority/></div>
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
          <section><h2 className="heading-icon"><Icon name="target"/>{project.isConcept ? 'Pertanyaan desain.' : 'Tentang project.'}</h2><p>{project.challenge}</p></section>
          <section><h2 className="heading-icon"><Icon name="layers"/>Pendekatan solusi.</h2><p>{project.solution}</p></section>
          {project.results && <section><h2 className="heading-icon"><Icon name="check"/>Hasil.</h2><p>{project.results}</p></section>}
          {!project.isConcept && bekasiWebsiteProjects.includes(project.slug) && <p><TextLink href={bekasiWebsiteSEO.path}>{bekasiWebsiteSEO.title}</TextLink></p>}
          <TextLink href="/kontak">Diskusikan proyek serupa</TextLink>
        </div>
      </div>
      <ProjectGallery images={gallery}/>
    </section>
    <CTA/>
  </></ServerTranslation>
}
