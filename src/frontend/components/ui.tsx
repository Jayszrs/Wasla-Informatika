import Link from 'next/link'
import Image from 'next/image'
import type { Media, Project, Post, Service, Team } from '@/shared/content-types'
import { RichText } from './rich-text'
import { Arrow, Plus, Icon, categoryIcon, type IconName } from './icons'
import { ConceptVisual } from './artwork'
import projectCovers from '@/shared/data/project-covers.json'
import { CharacterIcon } from './character-icon'
import { StudioIllustration, studioSubjectForService } from './studio-illustration'
import { mediaSource } from '@/shared/media'
import { teamContacts } from '@/shared/contacts'
import { DivisionStructure } from './division-structure'
import { withTranslation } from '@/frontend/lib/localize-tree'
import type { Locale } from '@/shared/i18n'

function ButtonLinkBase({
  href,
  children,
  variant = '',
  arrow = false,
}: {
  href: string
  children: React.ReactNode
  variant?: string
  arrow?: boolean
}) {
  return (
    <Link className={`button btn ${variant}`} href={href}>
      <span>{children}</span>{arrow && <Arrow diagonal/>}
    </Link>
  )
}

function TextLinkBase({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="text-link" href={href}>
      <span>{children}</span><Arrow diagonal/>
    </Link>
  )
}

function PageIntroBase({ title, copy, children, icon }: { title: string; copy: string; children?: React.ReactNode; icon?: IconName }) {
  return (
    <section className="page-intro">
      <div className={`wrap page-intro-content${icon ? ' page-intro-illustrated' : ''}`}>
        <div><h1>{title}</h1><div className="intro-bottom"><p>{copy}</p>{children}</div></div>
        {icon && <CharacterIcon subject={icon} className="page-intro-character" motion/>}
      </div>
    </section>
  )
}

function ContentBase({ data, locale }: { data?: Service['content'] | null; locale?: Locale }) {
  return data ? (
    <div className="prose">
      <RichText data={data} locale={locale}/>
    </div>
  ) : null
}

function MediaImageBase({ media, className = '', priority = false, sizes = '(max-width: 768px) 100vw, 65vw' }: { media?: number | Media | null; className?: string; priority?: boolean; sizes?: string }) {
  if (!media || typeof media !== 'object' || !media.url) return null
  return (
    <Image
      className={className}
      src={mediaSource(media.url)}
      width={media.width || 1200}
      height={media.height || 800}
      alt={media.alt}
      preload={priority}
      sizes={sizes}
    />
  )
}

function ProjectImageBase({ project, priority = false }: { project: Project; priority?: boolean; locale?: Locale }) {
  return project.thumbnail && typeof project.thumbnail === 'object' && project.thumbnail.url
    ? <MediaImage media={project.thumbnail} priority={priority} sizes={priority ? '(max-width: 768px) 100vw, 1100px' : '(max-width: 600px) 100vw, 45vw'}/>
    : project.isConcept ? <ConceptVisual variant={project.visual}/> : <div className="image-empty">Gambar proyek belum tersedia.</div>
}

function ProjectCardBase({ project, locale, lead }: { project: Project; locale?: Locale; lead?: boolean }) {
  const sources = (projectCovers as Record<string, string | string[]>)[project.slug]
  const thumbnail = typeof project.thumbnail === 'object' && project.thumbnail
  const cover = sources && thumbnail && [sources].flat().some(filename => thumbnail.filename === filename || thumbnail.url?.endsWith('/' + filename))
  return (
    <article className="project-card ft-work-item flat-project" data-lead={lead || undefined}>
      <Link className="project-image ft-work-media" href={`/portofolio/${project.slug}`} aria-label={`Lihat ${project.title}`}>
        {cover ? <Image className="project-editorial-cover" src={`/images/projects/covers/${project.slug}.webp`} alt="" width={1000} height={625} sizes={lead ? '(max-width: 800px) 100vw, 56vw' : '(max-width: 800px) 100vw, 48vw'}/> : <ProjectImage project={project} locale={locale}/>}
        {project.isConcept && <span className="concept-tag">Konsep Eksplorasi</span>}
        <span className="flat-project-arrow"><Arrow diagonal/></span>
      </Link>
      <div className="project-card-copy"><div className="project-caption">
        <h3>
          <Link href={`/portofolio/${project.slug}`}>{project.title}</Link>
        </h3>
        <span><Icon name={categoryIcon(project.category)} size={15}/>{project.category}</span>
      </div>
      <p className="project-card-summary">{project.excerpt}</p>
      <div className="project-links"><Link href={`/portofolio/${project.slug}`}><Icon name="image" size={15}/>Lihat project</Link>{project.externalLink?.startsWith('https://') && <a className="project-live" href={project.externalLink} target="_blank" rel="noopener noreferrer" aria-label={`Buka website ${project.title}`}><Icon name="globe" size={15}/>Kunjungi website</a>}</div></div>
    </article>
  )
}

function PostCardBase({ post, index = 0, locale = 'id' }: { post: Post; index?: number; locale?: Locale }) {
  return (
    <article className="post-card">
      <Link href={`/insights/${post.slug}`} className={`post-image post-art-${index % 3}`} aria-label={`Baca ${post.title}`}>
        {post.image && typeof post.image === 'object' ? (
          <MediaImage media={post.image} />
        ) : (
          <span aria-hidden="true" className="article-graphic">{post.title}</span>
        )}
        <span className="post-cat-badge"><Icon name={categoryIcon(post.category)} size={16}/>{post.category}</span>
        <span className="circle-arrow">
          <Arrow diagonal />
        </span>
      </Link>
      <p className="post-meta"><Icon name="calendar" size={16}/>
        {new Date(post.publishedAt).toLocaleDateString(locale === 'en' ? 'en-GB' : 'id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'Asia/Jakarta',
        })}
      </p>
      <h3>
        <Link href={`/insights/${post.slug}`}>{post.title}</Link>
      </h3>
      <p>{post.excerpt}</p>
    </article>
  )
}

function ServiceRowBase({ service }: { service: Service; index?: number }) {
  const subject = studioSubjectForService(service.slug)
  return (
    <article className="service-row our-service-item">
      <div className="service-illustration" data-service={service.slug} data-scene={subject}>
        {subject ? <StudioIllustration subject={subject} sizes="(max-width: 767px) 66vw, 36vw"/> : <CharacterIcon subject={service.slug} motion/>}
      </div>
      <div className="our-service-content">
        <h3 className="our-service-title">{service.title}</h3>
        <p className="our-service-desc">{service.excerpt}</p>
        <ButtonLink href={`/layanan/${service.slug}`} variant="button-outline">Pelajari layanan</ButtonLink>
      </div>
    </article>
  )
}

function CTABase({ title = 'Langkah berikutnya, kita mulai bersama.' }: { title?: string }) {
  return (
    <section className="final-cta">
      <div className="wrap">
        <div className="final-cta-content">
          <h2>{title}</h2>
          <p>Ceritakan rencana Anda. Kita petakan kebutuhan digital atau produksi visual sesuai tujuan Anda.</p>
          <ButtonLink href="/kontak" variant="button-white btn-white" arrow>
            Mulai konsultasi
          </ButtonLink>
        </div>
        <Image className="final-cta-art" src="/images/campaign/website-characters.webp" quality={90} alt="" width={1353} height={1074} sizes="(max-width: 700px) 58vw, 380px"/>
        <span className="cta-line" aria-hidden="true" />
      </div>
    </section>
  )
}

function ProcessBase() {
  return (
    <section className="process-section"><div className="wrap">
      <div className="section-heading text-center">
        <h2>Dari percakapan,<br />menjadi kenyataan.</h2>
        <p>Proses yang terbuka, dengan arah dan keputusan yang kita pahami bersama.</p>
      </div>
      <ol className="process-list">
        {[
          ['Kenali kebutuhan', 'Kita membahas tujuan bisnis, pengguna, dan masalah yang perlu diselesaikan.'],
          ['Rancang arahnya', 'Prioritas menjadi alur, struktur, dan desain yang dapat ditinjau bersama.'],
          ['Bangun solusinya', 'Pengembangan bertahap memberi ruang untuk menguji dan menyempurnakan.'],
          ['Luncurkan & rawat', 'Persiapan peluncuran, dokumentasi, dan dukungan sesuai lingkup proyek.'],
        ].map(([title, copy], i) => (
          <li key={title} className="process-item">
            <span className="process-number"><Icon name={(['search', 'pen', 'code', 'check'] as const)[i]} size={28}/></span>
            <h3>{title}</h3>
            <p>{copy}</p>
          </li>
        ))}
      </ol>
    </div></section>
  )
}

function TeamSectionBase({ members, showAboutLink = true }: { members: Team[]; showAboutLink?: boolean }) {
  return <section className="team-section wrap"><DivisionStructure contacts={teamContacts(members)} members={members}/>{showAboutLink && <TextLink href="/tentang-kami">Mengenal Wasla</TextLink>}</section>
}

function FAQSectionBase({ items }: { items: { id: number; question: string; answer: string }[] }) {
  return (
    <section className="faq-section wrap">
      <div>
        <h2>Sebelum kita<br />mulai.</h2>
        <p>Beberapa hal yang membantu Anda mempersiapkan percakapan.</p>
        <div style={{ marginTop: '24px' }}>
          <TextLink href="/kontak">Diskusikan kebutuhan</TextLink>
        </div>
      </div>
      <div className="faq-list">
        {items.map(f => (
          <details key={f.id}>
            <summary>
              <span>{f.question}</span>
              <Plus />
            </summary>
            <p>{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export const ButtonLink = withTranslation(ButtonLinkBase)
export const TextLink = withTranslation(TextLinkBase)
export const PageIntro = withTranslation(PageIntroBase)
export const Content = withTranslation(ContentBase)
export const MediaImage = withTranslation(MediaImageBase)
export const ProjectImage = withTranslation(ProjectImageBase)
export const ProjectCard = withTranslation(ProjectCardBase)
export const PostCard = withTranslation(PostCardBase)
export const ServiceRow = withTranslation(ServiceRowBase)
export const CTA = withTranslation(CTABase)
export const Process = withTranslation(ProcessBase)
export const TeamSection = withTranslation(TeamSectionBase)
export const FAQSection = withTranslation(FAQSectionBase)
