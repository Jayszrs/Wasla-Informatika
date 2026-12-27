import { ServerTranslation } from '@/frontend/components/server-translation'
import { WebsitePackages } from '@/frontend/components/website-packages'
import Link from 'next/link'
import { getServices, getProjects, getSettings, getTestimonials, getTeam, getVideoLibrary } from '@/backend/cms'
import { Arrow, Icon } from '@/frontend/components/icons'
import { HighlightArt } from '@/frontend/components/highlight-art'
import Image from 'next/image'
import websiteCharacters from '../../../public/images/campaign/website-characters.webp'
import { ButtonLink, ProjectCard } from '@/frontend/components/ui'
import { ContactForm } from '@/frontend/components/contact-form'
import { homeSEO, localizedPageMeta, serviceAreas, serviceSEO, siteURL } from '@/frontend/lib/seo'
import { StructuredData } from '@/frontend/components/structured-data'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPath, translate } from '@/shared/i18n'
import { DivisionStructure } from '@/frontend/components/division-structure'
import { TechnologyLogos } from '@/frontend/components/technology-logos'
import { teamContacts } from '@/shared/contacts'
import { HighlightsHero } from '@/frontend/components/highlights-hero'
import { showcaseOrder } from '@/shared/showcase'
import { ProjectInstitutions } from '@/frontend/components/homepage-proof'
import { VideoPortfolio } from '@/frontend/components/video-portfolio'
import { SocialGallery } from '@/frontend/components/social-gallery'
import { indonesiaIT } from '@/shared/it-service-area'
import { dailyOffer } from '@/shared/daily-offers'
import { DailyOffer } from '@/frontend/components/daily-offer'
import { CharacterIcon } from '@/frontend/components/character-icon'

export async function generateMetadata() {
  const locale = await getLocale()
  return locale === 'en' ? localizedPageMeta(homeSEO.titleEn, homeSEO.descriptionEn, '/') : localizedPageMeta(homeSEO.title, homeSEO.description, '/')
}

export default async function Home() {
  const locale = await getLocale()
  const url = `${siteURL()}${localizedPath('/', locale)}`
  const [settings, services, projects, testimonials, team, videos] = await Promise.all([getSettings(), getServices(), getProjects(), getTestimonials(), getTeam(), getVideoLibrary()])
  const en = locale === 'en'
  const title = en ? homeSEO.titleEn : homeSEO.title
  const description = en ? homeSEO.descriptionEn : homeSEO.description
  const orderedProjects = [...projects.docs].sort(showcaseOrder)
  const websiteService = serviceSEO['website-development']
  const remoteServiceAreas = [...serviceAreas.map(name => ({ '@type': 'City', name })), indonesiaIT.area]
  const contacts = teamContacts(team.docs)
  return <ServerTranslation>{<>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: `Wasla Informatika | ${title}`, description, inLanguage: locale === 'en' ? 'en-US' : 'id-ID', isPartOf: { '@id': `${siteURL()}/#website` }, about: { '@id': `${siteURL()}/#organization` }, mainEntity: { '@id': `${siteURL()}${localizedPath('/layanan/website-development', locale)}#service` } },
      { '@type': 'Service', '@id': `${siteURL()}${localizedPath('/layanan/website-development', locale)}#service`, name: translate(websiteService.title, locale), description: translate(websiteService.description, locale), serviceType: translate('Jasa Pembuatan Website', locale), url: `${siteURL()}${localizedPath('/layanan/website-development', locale)}`, provider: { '@id': `${siteURL()}/#organization` }, areaServed: remoteServiceAreas },
      { '@type': 'Service', '@id': `${siteURL()}${localizedPath('/layanan/custom-software', locale)}#service`, name: translate('Jasa Pembuatan Software', locale), description: translate('Software custom untuk alur kerja, dashboard, dan integrasi bisnis.', locale), serviceType: translate('Jasa Pembuatan Software', locale), url: `${siteURL()}${localizedPath('/layanan/custom-software', locale)}`, provider: { '@id': `${siteURL()}/#organization` }, areaServed: remoteServiceAreas },
    ] }}/>
    <DailyOffer selection={dailyOffer()} locale={locale} contact={contacts.find(person => /suroso/i.test(person.name))}/>
    <HighlightsHero locale={locale} videos={videos}/>
    <section className="wrap home-service-intro" aria-labelledby="home-service-title">
      <div>
        <h1 id="home-service-title">{title}</h1>
        <p>{en ? 'Wasla Informatika builds landing pages, company websites and sites with a CMS for businesses and organisations across Jakarta, Bogor, Depok, Tangerang and Bekasi.' : 'Wasla Informatika membuat landing page, website company profile, dan website dengan CMS untuk bisnis dan organisasi di Jakarta, Bogor, Depok, Tangerang, dan Bekasi.'}</p>
      </div>
      <div className="home-service-actions">
        <CharacterIcon subject="website" className="home-intro-character"/>
        <ButtonLink href="/layanan/website-development" arrow>{en ? 'Explore website development' : 'Lihat jasa pembuatan website'}</ButtonLink>
        <ButtonLink href="/paket-website" variant="button-outline">{en ? 'Website packages' : 'Lihat paket website'}</ButtonLink>
      </div>
    </section>
    <ProjectInstitutions projects={projects.docs} locale={locale}/>

    <section className="project-showcase" id="featured-works"><div className="works-section wrap">
      <div className="section-heading showcase-heading">
        <div><h2 className="home-work-title">{locale === 'en' ? 'Built by Wasla' : 'Galeri karya Wasla'}</h2><p>Website dan aplikasi yang telah kami kerjakan untuk pendidikan, organisasi, dan bisnis.</p></div>
        <Image className="showcase-spot" src={websiteCharacters} alt="" sizes="(max-width: 620px) 106px, 184px"/>
      </div>
      <div className="project-grid homepage-projects">{orderedProjects.map((p, index) => <ProjectCard key={p.id} project={p} lead={index === 0}/>)}</div>
      {!orderedProjects.length && <p>Project sedang diperbarui. Mari diskusikan kebutuhan Anda.</p>}
    </div></section>
    <VideoPortfolio showAll items={videos}/>
    <WebsitePackages packages={settings.websitePackages}/>

    <div className="wrap home-resources">
      <article><HighlightArt subject="learning" sizes="(max-width: 640px) 115px, 170px"/><div><h2>{locale === 'en' ? 'IT education' : 'Edukasi IT'}</h2><p>{locale === 'en' ? 'Practice web coding, computer networks, and defensive cybersecurity.' : 'Belajar coding web, jaringan komputer, dan keamanan siber defensif.'}</p><Link className="feature-action" href="/e-learning">{locale === 'en' ? 'Browse IT classes' : 'Lihat kelas IT'}<Arrow diagonal/></Link></div></article>
      <article><HighlightArt subject="career" sizes="(max-width: 640px) 115px, 170px"/><div><h2>{locale === 'en' ? 'Jobs & internships' : 'Lowongan & magang'}</h2><p>{locale === 'en' ? 'Find job listings and internships shared in the Wasla career directory.' : 'Cari info lowongan IT dan magang di direktori Karier Wasla.'}</p><Link className="feature-action" href="/karier">{locale === 'en' ? 'Browse job listings' : 'Buka info lowongan'}<Arrow diagonal/></Link></div></article>
    </div>

    <SocialGallery settings={settings} locale={locale}/>

    <section className="agency-feature wrap">
      <div className="agency-feature-visual agency-feature-static illustrated-feature"><Image src="/images/campaign/workflow-characters.webp" quality={90} alt="" width={1393} height={1037} sizes="(max-width: 768px) 100vw, 50vw"/></div>
      <div className="agency-feature-copy">
        <article><div><h2>Jasa pembuatan website<br/>di Jabodetabek.</h2><p>Wasla Informatika membantu bisnis di Jakarta, Bogor, Depok, Tangerang, dan Bekasi membuat landing page, website company profile, serta aplikasi web. Desain responsif, pengelolaan konten, dan integrasi dibahas sesuai kebutuhan usaha Anda.</p><Link className="text-link" href="/layanan/website-development">Lihat jasa pembuatan website</Link><Link className="text-link" href="/jasa-pembuatan-website-bekasi">Jasa pembuatan website Bekasi</Link><p>Baru mulai? Baca <Link href="/cara-membuat-website">cara membuat website</Link> untuk menyiapkan tujuan, konten, domain, dan anggaran sebelum memilih paket.</p></div></article>
        <article><div><h2>Jasa pembuatan software<br/>untuk alur kerja bisnis.</h2><p>Ketika kebutuhan tim melampaui website informasi, software custom dapat membantu pencatatan, penugasan, persetujuan, dan integrasi data. Kita mulai dari proses yang ingin diperbaiki, pengguna, serta prioritas fitur, lalu menyusun tahapan pengembangan dan estimasi.</p><Link className="text-link" href="/layanan/custom-software">Lihat jasa pembuatan software</Link><p>Masih menentukan arah? Bahas pilihan dan prioritas bersama <Link href="/layanan/it-consultation">IT consultant</Link>.</p></div></article>
        <article><div>
          <CharacterIcon subject="network" className="home-coverage-character"/>
          <h2>{en ? 'Online IT services across Indonesia' : 'Layanan IT online seluruh Indonesia'}</h2>
          <p>{en ? 'Discuss website, application, or systems requirements online and review each development milestone with the Wasla team.' : 'Bahas kebutuhan website, aplikasi, atau sistem dari kota Anda secara online dan tinjau tiap tahap pengembangan bersama tim Wasla.'}</p>
          <Link className="text-link" href={indonesiaIT.path}>{en ? 'See our coverage and services' : 'Lihat cakupan dan layanan IT'}</Link>
        </div></article>
      </div>
    </section>

    <section className="technology-section wrap"><div className="section-heading centered"><h2 className="heading-icon"><Icon name="code"/>Teknologi kami</h2><p>Pilihan teknologi untuk kebutuhan website, aplikasi, dan integrasi. Sentuh logo untuk mengenal perangkatnya.</p></div><TechnologyLogos/></section>

    <section className="consultation-section" id="konsultasi"><div className="wrap"><DivisionStructure contacts={contacts} members={team.docs}/><div className="consultation-grid"><div className="consultation-info"><h2 className="heading-icon"><Icon name="mail"/>Ceritakan project Anda.</h2><p>Sampaikan tujuan bisnis dan kebutuhan Anda. Pilih rekan diskusi, siapkan ringkasan, lalu lanjutkan percakapan melalui WhatsApp.</p><p>Lingkup, jadwal, dan biaya dibahas bersama sesuai kebutuhan project.</p>{settings.email && <a className="text-link" href={`mailto:${settings.email}`}>{settings.email}<Arrow diagonal/></a>}</div><ContactForm services={services.docs.map(s => s.title)} contacts={contacts}/></div></div></section>

    {!!testimonials.docs.length && <section className="testimonials-section wrap"><div className="section-heading centered"><h2 className="heading-icon"><Icon name="team"/>Cerita kolaborasi</h2><p>Pengalaman yang dibagikan oleh rekan kolaborasi Wasla.</p></div><div className="testimonials-grid">{testimonials.docs.map(t => <figure key={t.id} className="testimony-card"><blockquote>{t.quote}</blockquote><figcaption><strong>{t.clientName}</strong> · {t.company}</figcaption></figure>)}</div></section>}
  </>}</ServerTranslation>
}
