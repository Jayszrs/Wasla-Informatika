import { ServerTranslation } from '@/frontend/components/server-translation'
import { WebsitePackages } from '@/frontend/components/website-packages'
import Link from 'next/link'
import { getServices, getProjects, getSettings, getTestimonials, getTeam, getVideoLibrary } from '@/backend/cms'
import { Arrow, Icon } from '@/frontend/components/icons'
import { CharacterIcon } from '@/frontend/components/character-icon'
import { StudioIllustration, type StudioSubject } from '@/frontend/components/studio-illustration'
import { SectionWave } from '@/frontend/components/artwork'
import Image from 'next/image'
import { ButtonLink, ProjectCard } from '@/frontend/components/ui'
import { ContactForm } from '@/frontend/components/contact-form'
import { homeSEO, localizedPageMeta, serviceAreas, siteURL } from '@/frontend/lib/seo'
import { StructuredData } from '@/frontend/components/structured-data'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPath, translate } from '@/shared/i18n'
import { DivisionStructure } from '@/frontend/components/division-structure'
import { TechnologyLogos } from '@/frontend/components/technology-logos'
import { teamContacts } from '@/shared/contacts'
import { TeamHero } from '@/frontend/components/team-hero'
import { showcaseOrder } from '@/shared/showcase'
import { ProjectInstitutions } from '@/frontend/components/homepage-proof'
import { WelcomeCampaign } from '@/frontend/components/welcome-campaign'
import { isYearEndPromoActive } from '@/shared/year-end-promo'
import { VideoPortfolio } from '@/frontend/components/video-portfolio'

const serviceGroups: { subject: StudioSubject; title: [string, string]; description: [string, string]; slugs: string[] }[] = [
  { subject: 'web', title: ['Website & aplikasi', 'Websites & apps'], description: ['Dari website bisnis yang mudah dikelola sampai software yang mengikuti alur kerja tim.', 'From websites your team can manage to software that fits the way you work.'], slugs: ['website-development', 'custom-software', 'web-application'] },
  { subject: 'creative', title: ['Foto, video & desain', 'Photo, video & design'], description: ['Dokumentasikan acara, edit video, atau siapkan materi visual untuk bisnis Anda.', 'Document an event, edit a video, or create visual materials for your business.'], slugs: ['photography', 'video-editing', 'creative-editing'] },
  { subject: 'network', title: ['Jaringan & keamanan', 'Networks & security'], description: ['Rancang jaringan dan lindungi sistem yang dipakai tim Anda sehari-hari.', 'Design networks and protect the systems your team uses every day.'], slugs: ['network-cyber-security'] },
]

export async function generateMetadata() { return localizedPageMeta(homeSEO.title, homeSEO.description, '/') }

export default async function Home() {
  const locale = await getLocale()
  const url = `${siteURL()}${localizedPath('/', locale)}`
  const [settings, services, projects, testimonials, team, videos] = await Promise.all([getSettings(), getServices(), getProjects(), getTestimonials(), getTeam(), getVideoLibrary()])
  const featured = projects.docs.filter(p => p.featured).sort(showcaseOrder).slice(0, 10)
  const contacts = teamContacts(team.docs)
  const localCopy = locale === 'en' ? 1 : 0
  const illustratedServices = serviceGroups.map(group => ({ ...group, services: group.slugs.flatMap(slug => services.docs.filter(service => service.slug === slug)) })).filter(group => group.services.length)
  const offerActive = isYearEndPromoActive()
  return <ServerTranslation>{<>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: `Wasla Informatika | ${translate(homeSEO.title, locale)}`, description: translate(homeSEO.description, locale), inLanguage: locale === 'en' ? 'en-US' : 'id-ID', isPartOf: { '@id': `${siteURL()}/#website` }, about: { '@id': `${siteURL()}/#organization` }, mainEntity: { '@id': `${siteURL()}${localizedPath('/layanan/website-development', locale)}#service` } },
      { '@type': 'Service', '@id': `${siteURL()}${localizedPath('/layanan/website-development', locale)}#service`, name: translate(homeSEO.title, locale), description: translate(homeSEO.introduction, locale), serviceType: translate('Jasa Pembuatan Website', locale), url: `${siteURL()}${localizedPath('/layanan/website-development', locale)}`, provider: { '@id': `${siteURL()}/#organization` }, areaServed: serviceAreas.map(name => ({ '@type': 'City', name })) },
      { '@type': 'Service', '@id': `${siteURL()}${localizedPath('/layanan/custom-software', locale)}#service`, name: translate('Jasa Pembuatan Software', locale), description: translate('Software custom untuk alur kerja, dashboard, dan integrasi bisnis.', locale), serviceType: translate('Jasa Pembuatan Software', locale), url: `${siteURL()}${localizedPath('/layanan/custom-software', locale)}`, provider: { '@id': `${siteURL()}/#organization` }, areaServed: serviceAreas.map(name => ({ '@type': 'City', name })) },
    ] }}/>
    <TeamHero members={team.docs} copy={locale === 'en' ? 'We design websites, apps, and software with teams across Greater Jakarta.' : 'Tim di balik website, aplikasi, dan software untuk bisnis dan komunitas di Jabodetabek.'} offerActive={offerActive}/>
    <WelcomeCampaign offerActive={offerActive}/>
    <ProjectInstitutions projects={projects.docs} locale={locale}/>

    <section className="works-section wrap" id="featured-works">
      <div className="section-heading centered"><h1 className="home-work-title">{locale === 'en' ? 'Websites, apps & software by Wasla' : 'Website, aplikasi & software karya Wasla'}</h1><p>Website dan aplikasi yang telah kami kerjakan untuk pendidikan, organisasi, dan bisnis.</p></div>
      <div className="project-grid homepage-projects">{featured.map(p => <ProjectCard key={p.id} project={p}/>)}</div>
      {!featured.length && <p>Project sedang diperbarui. Mari diskusikan kebutuhan Anda.</p>}
      <div className="section-action"><ButtonLink href="/portofolio" variant="button-outline">Lihat semua project</ButtonLink></div>
    </section>
    <VideoPortfolio compact items={videos}/>
    <SectionWave variant="light-dark"/>

    <section className="services-section" id="layanan"><div className="wrap">
      <div className="section-heading centered"><h2 className="heading-icon"><Icon name="layers"/>Layanan kami</h2><p>Pengembangan website dan aplikasi, fotografi, serta penyuntingan visual untuk kebutuhan bisnis dan momen Anda.</p></div>
      <div className="illustrated-services">{illustratedServices.map(group => <article key={group.subject} data-subject={group.subject}>
        <div className="illustrated-service-visual"><StudioIllustration subject={group.subject} sizes="(max-width: 660px) 65vw, (max-width: 1000px) 28vw, 325px"/></div>
        <div className="illustrated-service-copy">
          <h3>{group.title[localCopy]}</h3><p>{group.description[localCopy]}</p>
          <ul>{group.services.map(service => <li key={service.id}><Link href={`/layanan/${service.slug}`}>{service.title}<Arrow diagonal/></Link></li>)}</ul>
        </div>
      </article>)}</div>
      <div className="section-action"><Link className="all-services" href="/layanan">Jelajahi seluruh layanan</Link></div>
    </div></section>
    <SectionWave/>

    <WebsitePackages packages={settings.websitePackages}/>

    <section className="home-learning wrap" aria-labelledby="home-learning-title">
      <CharacterIcon subject="writing" className="home-learning-art" motion/>
      <div><h2 id="home-learning-title">{locale === 'en' ? 'Learn with Wasla' : 'Belajar bareng Wasla'}</h2><p>{locale === 'en' ? 'Start with coding, computer networks or defensive cybersecurity. Practice and earn a completion certificate.' : 'Mulai dari coding, jaringan komputer, atau keamanan siber defensif. Coba latihan dan dapatkan sertifikat penyelesaian.'}</p></div>
      <Link href="/e-learning">{locale === 'en' ? 'Explore E-learning' : 'Jelajahi E-learning'}<Arrow diagonal/></Link>
    </section>

    <section className="agency-feature wrap">
      <div className="agency-feature-visual agency-feature-static illustrated-feature"><Image src="/images/campaign/workflow-characters.webp" alt="" width={880} height={660} sizes="(max-width: 768px) 100vw, 50vw"/></div>
      <div className="agency-feature-copy">
        <article><div><h2>Jasa pembuatan website<br/>di Jabodetabek.</h2><p>Wasla Informatika membantu bisnis di Jakarta, Bogor, Depok, Tangerang, dan Bekasi membuat landing page, website company profile, serta aplikasi web. Desain responsif, pengelolaan konten, dan integrasi dibahas sesuai kebutuhan usaha Anda.</p><Link className="text-link" href="/layanan/website-development">Lihat jasa pembuatan website</Link><Link className="text-link" href="/jasa-pembuatan-website-bekasi">Jasa pembuatan website Bekasi</Link><p>Baru mulai? Baca <Link href="/cara-membuat-website">cara membuat website</Link> untuk menyiapkan tujuan, konten, domain, dan anggaran sebelum memilih paket.</p></div></article>
        <article><div><h2>Jasa pembuatan software<br/>untuk alur kerja bisnis.</h2><p>Ketika kebutuhan tim melampaui website informasi, software custom dapat membantu pencatatan, penugasan, persetujuan, dan integrasi data. Kita mulai dari proses yang ingin diperbaiki, pengguna, serta prioritas fitur, lalu menyusun tahapan pengembangan dan estimasi.</p><Link className="text-link" href="/layanan/custom-software">Lihat jasa pembuatan software</Link><p>Masih menentukan arah? Bahas pilihan dan prioritas bersama <Link href="/layanan/it-consultation">IT consultant</Link>.</p></div></article>
      </div>
    </section>

    <section className="technology-section wrap"><div className="section-heading centered"><h2 className="heading-icon"><Icon name="code"/>Teknologi kami</h2><p>Pilihan teknologi untuk kebutuhan website, aplikasi, dan integrasi. Sentuh logo untuk mengenal perangkatnya.</p></div><TechnologyLogos/></section>

    <section className="consultation-section" id="konsultasi"><div className="wrap"><DivisionStructure contacts={contacts} members={team.docs}/><div className="consultation-grid"><div className="consultation-info"><h2 className="heading-icon"><Icon name="mail"/>Ceritakan project Anda.</h2><p>Sampaikan tujuan bisnis dan kebutuhan Anda. Pilih rekan diskusi, siapkan ringkasan, lalu lanjutkan percakapan melalui WhatsApp.</p><p>Lingkup, jadwal, dan biaya dibahas bersama sesuai kebutuhan project.</p>{settings.email && <a className="text-link" href={`mailto:${settings.email}`}>{settings.email}<Arrow diagonal/></a>}</div><ContactForm services={services.docs.map(s => s.title)} contacts={contacts}/></div></div></section>

    {!!testimonials.docs.length && <section className="testimonials-section wrap"><div className="section-heading centered"><h2 className="heading-icon"><Icon name="team"/>Cerita kolaborasi</h2><p>Pengalaman yang dibagikan oleh rekan kolaborasi Wasla.</p></div><div className="testimonials-grid">{testimonials.docs.map(t => <figure key={t.id} className="testimony-card"><blockquote>{t.quote}</blockquote><figcaption><strong>{t.clientName}</strong> · {t.company}</figcaption></figure>)}</div></section>}
  </>}</ServerTranslation>
}
