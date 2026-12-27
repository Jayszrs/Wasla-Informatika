import Link from 'next/link'
import Image from 'next/image'
import { getProjects, getServices, getTeam } from '@/backend/cms'
import { CTA, TeamSection } from '@/frontend/components/ui'
import { TechnologyLogos } from '@/frontend/components/technology-logos'
import { ProjectInstitutions } from '@/frontend/components/homepage-proof'
import { IntroPhoto } from '@/frontend/components/intro-photo'
import { Arrow, Icon, serviceIcon, type IconName } from '@/frontend/components/icons'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { technologyBrand } from '@/frontend/lib/technologies'
import { StructuredData } from '@/frontend/components/structured-data'
import { localizedPath, translate } from '@/shared/i18n'
import { teamDetails, teamPath, teamPortrait } from '@/shared/team-profiles'
import { mediaSource } from '@/shared/media'
import styles from './about-surface.module.css'

const aboutCopy = {
  id: {
    title: 'Tentang Wasla Informatika',
    description: 'Kenali tim Wasla Informatika di Bekasi, layanan pembuatan website dan software di Jabodetabek, serta kelas edukasi IT untuk pemula.',
    intro: 'Sejak Agustus 2026, tim Wasla membantu bisnis, sekolah, dan komunitas di Bekasi dan Jabodetabek membangun website serta sistem digital. Kami juga membuka akses belajar IT lewat kelas praktis.',
    links: [
      { href: '/jasa-pembuatan-website-bekasi', label: 'Jasa pembuatan website Bekasi', icon: 'globe' },
      { href: '/layanan/website-development', label: 'Pembuatan website Jabodetabek', icon: 'monitor' },
      { href: '/e-learning', label: 'Belajar coding dan jaringan', icon: 'school' },
      { href: '/karier', label: 'Lowongan IT dan magang', icon: 'case' },
    ],
  },
  en: {
    title: 'About Wasla Informatika',
    description: 'Meet Wasla Informatika’s team in Bekasi. Explore website and software development in Greater Jakarta and practical IT classes for beginners.',
    intro: 'Since August 2026, Wasla has helped businesses, schools, and communities in Bekasi and Greater Jakarta build websites and digital systems. Our hands-on classes also make IT skills more accessible.',
    links: [
      { href: '/jasa-pembuatan-website-bekasi', label: 'Web development in Bekasi', icon: 'globe' },
      { href: '/layanan/website-development', label: 'Web development in Greater Jakarta', icon: 'monitor' },
      { href: '/e-learning', label: 'Learn coding and networking', icon: 'school' },
      { href: '/karier', label: 'IT jobs and internships', icon: 'case' },
    ],
  },
} satisfies Record<'id' | 'en', { title: string; description: string; intro: string; links: { href: string; label: string; icon: IconName }[] }>

export async function generateMetadata() {
  const locale = await getLocale()
  return localizedPageMeta(locale === 'en' ? 'About Our Team and Services' : 'Tentang Tim dan Layanan Kami', aboutCopy[locale].description, '/tentang-kami')
}

export default async function AboutPage() {
  const [locale, { docs: team }, { docs: services }, { docs: projects }] = await Promise.all([getLocale(), getTeam(), getServices(), getProjects()])
  const en = locale === 'en'
  const copy = aboutCopy[locale]
  const path = (href: string) => localizedPath(href, locale)
  const url = siteURL() + path('/tentang-kami')
  const missionIcons = ['code', 'layers', 'school'] as const
  const mission = en ? [
    'Build websites, apps, and systems people can use and maintain with confidence.',
    'Help clients agree on what matters first, then develop the technology around their needs and budget.',
    'Make IT easier to learn through hands-on lessons and share job and internship information.',
  ] : [
    'Membangun website, aplikasi, dan sistem yang mudah dipakai serta dikelola.',
    'Membantu klien menentukan prioritas dan mengembangkan teknologi sesuai kebutuhan serta anggaran.',
    'Membuka akses belajar IT lewat materi praktis dan membagikan informasi lowongan kerja serta magang.',
  ]
  return <>
    <StructuredData data={{ '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${url}#webpage`, url,
      name: copy.title, description: copy.description, inLanguage: en ? 'en-US' : 'id-ID', about: { '@id': `${siteURL()}/#organization` },
    }}/>
    <section className="page-intro" aria-labelledby="about-title">
      <IntroPhoto name="about"/>
      <div className="wrap photo-intro-copy">
        <div><h1 id="about-title">{copy.title}</h1>
          <p>{copy.intro}</p>
          <div className={styles.heroActions}>
            <a href="#layanan" className="feature-action"><Icon name="layers" size={17}/>{en ? 'Explore our services' : 'Jelajahi layanan Wasla'}<Arrow diagonal/></a>
            {!!team.length && <a href="#tim-wasla" className="feature-action feature-action-quiet"><Icon name="team" size={17}/>{en ? 'Meet the team' : 'Kenali tim Wasla'}</a>}
          </div>
        </div>
      </div>
    </section>
    <section className={`wrap ${styles.mission}`} aria-label={en ? 'Vision and mission' : 'Visi dan misi'}>
      <div><h2><span className={styles.missionIcon}><Icon name="target" size={26}/></span>{en ? 'Our vision' : 'Visi Wasla'}</h2><p>{en ? 'To be a technology partner that helps organisations work better and gives more people a practical way to learn IT.' : 'Menjadi mitra teknologi yang membantu organisasi bekerja lebih baik, sekaligus membuka jalan bagi lebih banyak orang untuk belajar IT.'}</p></div>
      <div><h2><span className={styles.missionIcon}><Icon name="layers" size={26}/></span>{en ? 'Our mission' : 'Misi Wasla'}</h2><ul>{mission.map((item, index) => <li key={item}><Icon name={missionIcons[index]} size={20}/><span>{item}</span></li>)}</ul></div>
    </section>
    {!!team.length && <section className={styles.teamSurface} id="tim-wasla" aria-labelledby="about-team">
      <div className={`wrap ${styles.team}`}>
        <div className={styles.teamHeading}><h2 id="about-team"><Icon name="team" size={33}/>{en ? 'Meet the Wasla team' : 'Kenali tim Wasla'}</h2><p>{en ? 'Open a profile to see their experience, projects, and tools.' : 'Buka profil anggota untuk melihat pengalaman, project, dan teknologi yang mereka gunakan.'}</p></div>
        <div className={styles.people}>{team.map(member => {
          const photo = teamPortrait(member)
          const details = teamDetails(member)
          const technologies = [...(details.stack ?? []), ...(details.tools ?? [])].map(item => item.name)
          const labels = [...new Set((technologies.length ? technologies : details.focus ?? []))].slice(0, 4)
          return <article className={styles.person} key={member.id}>
            <Link className={styles.personLink} href={path(teamPath(member))}>
              <span className={styles.portrait}>{photo?.url ? <Image src={mediaSource(photo.url)} alt="" fill quality={90} sizes="(max-width: 630px) 46vw, (max-width: 1050px) 30vw, 285px"/> : <Icon name="person" size={56}/>}</span>
              <div className={styles.personIntro}><h3>{member.name}</h3><p>{translate(member.role, locale)}</p><span className={styles.profileArrow}><Arrow diagonal/></span></div>
            </Link>
            {!!labels.length && <ul className={styles.tags}>{labels.map(label => {
              const brand = technologyBrand(label)
              return <li key={label}>{brand ? <Image src={`/images/technology/${brand[0]}.svg`} alt="" width={15} height={15} unoptimized/> : <Icon name={technologies.length ? 'tools' : 'check'} size={14}/>}<span>{translate(label, locale)}</span></li>
            })}</ul>}
          </article>
        })}</div>
      </div>
    </section>}
    <section className={`wrap ${styles.services}`} id="layanan" aria-labelledby="about-services">
      <h2 id="about-services" className={styles.sectionTitle}><Icon name="layers" size={32}/>{en ? 'Our services' : 'Layanan yang kami sediakan'}</h2>
      <div className={styles.catalog}>{services.map(service => <article key={service.id}>
        <Link href={path(`/layanan/${service.slug}`)} aria-labelledby={`about-service-${service.slug}`}>
          <span className={styles.serviceIcon}><Icon name={serviceIcon(service.slug)} size={25}/></span>
          <div><h3 id={`about-service-${service.slug}`}>{translate(service.title, locale)}</h3><p>{translate(service.excerpt, locale)}</p></div>
        </Link>
      </article>)}</div>
      <nav className={styles.topicLinks} aria-label={en ? 'Explore services, learning and careers' : 'Jelajahi layanan, kelas, dan karier'}>{copy.links.map(({ href, label, icon }) => <Link href={path(href)} key={href}><Icon name={icon} size={17}/>{label}<Arrow diagonal/></Link>)}</nav>
    </section>
    <ProjectInstitutions projects={projects} locale={locale}/>
    <section className={`wrap ${styles.team}`} id="teknologi-tim" aria-labelledby="about-technology">
      <h2 id="about-technology" className={styles.sectionTitle}><Icon name="code" size={32}/>{en ? 'Technology we use' : 'Teknologi yang kami gunakan'}</h2>
      <TechnologyLogos/>
    </section>
    {!!team.length && <TeamSection members={team} showAboutLink={false}/>}
    <CTA/>
  </>
}
