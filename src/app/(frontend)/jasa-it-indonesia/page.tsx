import Link from 'next/link'
import { StructuredData } from '@/frontend/components/structured-data'
import { ButtonLink, PageIntro } from '@/frontend/components/ui'
import styles from '@/frontend/components/service-landing.module.css'
import { localServicePages } from '@/frontend/lib/local-service-pages'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { localizedPath } from '@/shared/i18n'
import { indonesiaIT } from '@/shared/it-service-area'
import { accountingConsulting } from '@/shared/accounting-consulting'

const services = [
  {
    href: '/layanan/website-development',
    id: { title: 'Pembuatan website', text: 'Company profile, landing page, atau katalog. Bahas formulir, domain, dan siapa yang akan memperbarui konten.' },
    en: { title: 'Website development', text: 'Company websites, landing pages, and catalogues. Discuss forms, domains, and who will maintain the content.' },
  },
  {
    href: '/layanan/web-application',
    id: { title: 'Pengembangan aplikasi web', text: 'Portal yang bisa diakses lewat browser untuk pelanggan, staf, atau anggota. Tentukan alur masuk dan tugas setiap peran.' },
    en: { title: 'Web application development', text: 'Browser-based portals for customers, staff, or members. Define how users sign in and what each role can do.' },
  },
  {
    href: '/layanan/custom-software',
    id: { title: 'Software custom dan integrasi', text: 'Hubungkan stok, persetujuan, dasbor, atau laporan lintas unit. Mulai dari satu alur kerja yang bisa diuji.' },
    en: { title: 'Custom software and integration', text: 'Connect inventory, approvals, dashboards, or reporting across teams. Start with one workflow you can test.' },
  },
  {
    href: '/layanan/it-consultation',
    id: { title: 'Konsultasi IT online', text: 'Tentukan prioritas, pilihan teknologi, dan estimasi tahap pertama berdasarkan kendala yang dihadapi tim.' },
    en: { title: 'Remote IT consulting', text: 'Decide priorities, technology choices, and the first-phase estimate based on your team’s constraints.' },
  },
  {
    href: '/layanan/network-cyber-security',
    id: { title: 'Jaringan dan keamanan siber defensif', text: 'Bahas desain jaringan, kontrol akses, dan pengamanan server. Jika perlu survei atau pemasangan fisik, sebutkan lokasinya saat konsultasi.' },
    en: { title: 'Networking and defensive cybersecurity', text: 'Discuss network design, access control, and server hardening. Mention the location if surveying or installation is needed.' },
  },
  {
    href: accountingConsulting.path,
    id: { title: 'Implementasi aplikasi akuntansi', text: 'Bahas alur transaksi, akses tim, dan perpindahan data sebelum menerapkan aplikasi akuntansi.' },
    en: { title: 'Accounting software implementation', text: 'Discuss transaction workflows, team access, and data migration before rolling out accounting software.' },
  },
] as const

export async function generateMetadata() {
  const locale = await getLocale()
  return localizedPageMeta(indonesiaIT.title[locale], indonesiaIT.description[locale], indonesiaIT.path)
}

export default async function Page() {
  const locale = await getLocale()
  const en = locale === 'en'
  const path = (href: string) => localizedPath(href, locale)
  const url = new URL(path(indonesiaIT.path), siteURL()).href
  const contact = path('/kontak#konsultasi-form')
  const action = en ? 'Start an online consultation' : 'Mulai konsultasi online'

  return <>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Service', '@id': `${url}#service`, url,
        name: indonesiaIT.title[locale], description: indonesiaIT.description[locale],
        serviceType: en ? 'Remote IT services' : 'Layanan IT jarak jauh',
        provider: { '@id': `${siteURL()}/#organization` }, areaServed: indonesiaIT.area,
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: en ? 'Wasla IT services' : 'Layanan IT Wasla',
          itemListElement: services.map(service => ({
            '@type': 'Offer', itemOffered: { '@type': 'Service', name: service[locale].title, url: new URL(path(service.href), siteURL()).href },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Beranda', item: new URL(path('/'), siteURL()).href },
          { '@type': 'ListItem', position: 2, name: indonesiaIT.title[locale], item: url },
        ],
      },
    ] }}/>
    <PageIntro photo="portfolio" title={indonesiaIT.title[locale]} copy={indonesiaIT.description[locale]}>
      <ButtonLink href={contact}>{action}</ButtonLink>
    </PageIntro>
    <div className={`wrap page-content ${styles.content}`}>
      <section className={styles.split}>
        <h2>{en ? 'Find the right IT service' : 'Pilih layanan sesuai kebutuhan tim'}</h2>
        <ul className={styles.examples}>{services.map(service => <li key={service.href}>
          <Link href={path(service.href)}>{service[locale].title}</Link>
          <p>{service[locale].text}</p>
        </li>)}</ul>
      </section>
      <section className={styles.split}>
        <h2>{en ? 'Service coverage across Indonesia' : 'Cakupan layanan seluruh Indonesia'}</h2>
        <div className="prose">
          <p>{en
            ? 'We work from Bekasi and coordinate projects online across Java, Sumatra, Kalimantan, Sulawesi, Bali and Nusa Tenggara, Maluku, and Papua. Let us know your city or regency and time zone so we can agree on meetings, reviews, and launch support.'
            : 'Tim kami berbasis di Bekasi dan menerima proyek online dari Jawa, Sumatra, Kalimantan, Sulawesi, Bali dan Nusa Tenggara, Maluku, hingga Papua. Sampaikan kota atau kabupaten dan zona waktu Anda agar jadwal rapat, review, dan pendampingan rilis bisa disepakati.'}</p>
          <ul>{Object.values(localServicePages).map(page => <li key={page.path}>
            <Link href={path(page.path)}>{page.title[locale]}</Link>
          </li>)}</ul>
        </div>
      </section>
      <section className={styles.split}>
        <h2>{en ? 'How a remote project works' : 'Cara kerja proyek jarak jauh'}</h2>
        <div className="prose">
          <ol>
            <li>{en ? 'Share your goals, the people who will use the system, and a sample workflow or site structure.' : 'Bagikan tujuan, siapa yang memakai sistem, dan contoh alur kerja atau struktur website.'}</li>
            <li>{en ? 'Agree with Wasla on the first release, estimate, schedule, and who signs off on each milestone.' : 'Sepakati versi awal, estimasi, jadwal, dan siapa yang menyetujui tiap tahap bersama Wasla.'}</li>
            <li>{en ? 'Review the design and test version online. Agree on access, documentation, and support during handover.' : 'Tinjau desain dan versi uji secara online. Sepakati akses, dokumentasi, dan dukungan saat serah terima.'}</li>
          </ol>
          <p>{en ? 'For on-site work, share the location and required equipment so the team can confirm availability.' : 'Untuk pekerjaan di lokasi, sertakan alamat dan kebutuhan peralatan agar tim bisa mengecek ketersediaannya.'}</p>
          <ButtonLink href={contact}>{action}</ButtonLink>
        </div>
      </section>
    </div>
  </>
}
