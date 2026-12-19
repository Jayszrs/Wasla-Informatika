import Link from 'next/link'
import { getProjects, getServices, getTeam } from '@/backend/cms'
import { CTA, TeamSection } from '@/frontend/components/ui'
import { TechnologyLogos } from '@/frontend/components/technology-logos'
import { ProjectInstitutions } from '@/frontend/components/homepage-proof'
import { HighlightArt } from '@/frontend/components/highlight-art'
import { Arrow, Icon, serviceIcon } from '@/frontend/components/icons'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { localizedPath, translate } from '@/shared/i18n'
import { teamDetails, teamPath } from '@/shared/team-profiles'
import styles from './about-surface.module.css'

export async function generateMetadata() {
  const en = await getLocale() === 'en'
  return localizedPageMeta(en ? 'About Wasla Informatika' : 'Tentang Wasla Informatika', en ? 'Founded in August 2026. Explore Wasla’s services, clients, people, and the technologies our team works with.' : 'Didirikan pada Agustus 2026. Kenali visi, misi, layanan, klien, anggota tim, dan teknologi Wasla Informatika.', '/tentang-kami')
}

export default async function AboutPage() {
  const [locale, { docs: team }, { docs: services }, { docs: projects }] = await Promise.all([getLocale(), getTeam(), getServices(), getProjects()])
  const en = locale === 'en'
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
    <section className={`page-intro ${styles.intro}`} aria-labelledby="about-title">
      <div className={`wrap ${styles.hero}`}>
        <div><h1 id="about-title">{en ? 'About Wasla Informatika' : 'Tentang Wasla Informatika'}</h1>
          <p>{en ? 'We founded Wasla in August 2026 to help businesses, schools, and communities use technology in their daily work.' : 'Wasla didirikan pada Agustus 2026 untuk membantu bisnis, sekolah, dan komunitas memakai teknologi dalam pekerjaan sehari-hari.'}</p>
          <a href="#layanan" className="feature-action">{en ? 'Explore our services' : 'Jelajahi layanan Wasla'}<Arrow diagonal/></a>
        </div>
        <HighlightArt subject="welcome" sizes="(max-width: 700px) 67vw, 450px" priority/>
      </div>
    </section>
    <section className={`wrap ${styles.mission}`} aria-label={en ? 'Vision and mission' : 'Visi dan misi'}>
      <div><h2>{en ? 'Our vision' : 'Visi Wasla'}</h2><p>{en ? 'To be a technology partner that helps organisations work better and gives more people a practical way to learn IT.' : 'Menjadi mitra teknologi yang membantu organisasi bekerja lebih baik, sekaligus membuka jalan bagi lebih banyak orang untuk belajar IT.'}</p></div>
      <div><h2>{en ? 'Our mission' : 'Misi Wasla'}</h2><ul>{mission.map(item => <li key={item}><Icon name="check" size={16}/><span>{item}</span></li>)}</ul></div>
    </section>
    <section className={`wrap ${styles.services}`} id="layanan" aria-labelledby="about-services">
      <h2 id="about-services">{en ? 'Our services' : 'Layanan yang kami sediakan'}</h2>
      <div className={styles.catalog}>{services.map(service => <article key={service.id}>
        <Icon name={serviceIcon(service.slug)} size={21}/>
        <div><h3><Link href={localizedPath(`/layanan/${service.slug}`, locale)}>{translate(service.title, locale)}<Arrow diagonal/></Link></h3><p>{translate(service.excerpt, locale)}</p></div>
      </article>)}</div>
    </section>
    <ProjectInstitutions projects={projects} locale={locale}/>
    <section className={`wrap ${styles.team}`} id="teknologi-tim" aria-labelledby="about-technology">
      <h2 id="about-technology">{en ? 'Technology and expertise' : 'Teknologi dan keahlian tim'}</h2>
      <TechnologyLogos/>
      <div className={styles.stack}>{team.map(member => {
        const details = teamDetails(member)
        const labels = [...new Set([...(details.stack ?? []).map(item => item.name), ...(details.tools ?? []).map(item => item.name)])]
        return <article key={member.id}>
          <h3><Link href={localizedPath(teamPath(member), locale)}>{member.name}<Arrow diagonal/></Link></h3><p>{member.role}</p>
          {!!(labels.length || details.focus?.length) && <ul>{(labels.length ? labels : details.focus ?? []).map(item => <li key={item}>{translate(item, locale)}</li>)}</ul>}
        </article>
      })}</div>
    </section>
    {!!team.length && <TeamSection members={team} showAboutLink={false}/>}
    <CTA/>
  </>
}
