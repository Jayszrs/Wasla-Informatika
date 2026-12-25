import Link from 'next/link'
import { serviceBySlug } from '@/backend/cms'
import { getLocale } from '@/frontend/lib/locale'
import { localServicePages, type LocalServicePage } from '@/frontend/lib/local-service-pages'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { localizedPath } from '@/shared/i18n'
import { indonesiaIT } from '@/shared/it-service-area'
import { StructuredData } from './structured-data'
import { ButtonLink, PageIntro } from './ui'
import styles from './service-landing.module.css'

export async function localServiceMetadata(page: LocalServicePage) {
  const locale = await getLocale()
  const { title, description, path } = localServicePages[page]
  return localizedPageMeta(title[locale], description[locale], path)
}

export async function LocalServiceLanding({ page }: { page: LocalServicePage }) {
  const detail = localServicePages[page]
  const [locale, service] = await Promise.all([getLocale(), serviceBySlug(detail.service)])
  const en = locale === 'en'
  const website = detail.service === 'website-development'
  const path = (href: string) => localizedPath(href, locale)
  const url = (href: string) => new URL(path(href), siteURL()).href
  const canonical = url(detail.path)
  const parent = `/layanan/${detail.service}`
  const title = detail.title[locale]
  const description = detail.description[locale]
  const parentTitle = website
    ? (en ? 'Website development in Greater Jakarta' : 'Jasa pembuatan website Jabodetabek')
    : (en ? 'Custom software development in Greater Jakarta' : 'Jasa pembuatan software di Jabodetabek')
  const serviceType = website
    ? (en ? 'Website development' : 'Pembuatan website')
    : (en ? 'Custom software development' : 'Pembuatan sistem dan software custom')
  const contact = path(service ? `/kontak?layanan=${encodeURIComponent(service.title)}` : '/kontak')
  const action = en ? 'Discuss your project' : 'Diskusikan kebutuhan Anda'

  return <>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Service', '@id': `${canonical}#service`, name: title, description, url: canonical, serviceType,
        provider: { '@id': `${siteURL()}/#organization` },
        areaServed: { '@type': detail.area.type, name: detail.area.name },
        isRelatedTo: { '@id': `${url(parent)}#service` },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Beranda', item: url('/') },
          { '@type': 'ListItem', position: 2, name: parentTitle, item: url(parent) },
          { '@type': 'ListItem', position: 3, name: title, item: canonical },
        ],
      },
    ] }}/>
    <PageIntro photo="portfolio" title={title} copy={description}><ButtonLink href={contact}>{action}</ButtonLink></PageIntro>
    <div className={`wrap page-content ${styles.content}`}>
      <section className={styles.split}>
        <h2>{detail.scope.title[locale]}</h2>
        <dl className={styles.options}>{detail.scope.details.map(item => <div key={item.title.id}>
          <dt>{item.title[locale]}</dt>
          <dd>{item.text[locale]}</dd>
        </div>)}</dl>
      </section>
      <section className={styles.split}>
        <h2>{en ? 'Project examples' : 'Contoh proyek'}</h2>
        <ul className={styles.examples}>{detail.examples.map(example => <li key={example.slug}>
          <Link href={path(`/portofolio/${example.slug}`)}>{example.title[locale]}</Link>
          <p>{example.text[locale]}</p>
        </li>)}</ul>
      </section>
      <section className={styles.split}>
        <h2>{detail.preparation.title[locale]}</h2>
        <div className="prose">
          <p>{detail.preparation.text[locale]}</p>
          <ul>
            <li><Link href={path(parent)}>{parentTitle}</Link></li>
            <li><Link href={path(indonesiaIT.path)}>{indonesiaIT.title[locale]}</Link></li>
            {website && <li><Link href={path('/paket-website')}>{en ? 'Explore website packages' : 'Lihat cakupan paket website'}</Link></li>}
          </ul>
          <ButtonLink href={contact}>{action}</ButtonLink>
        </div>
      </section>
    </div>
  </>
}
