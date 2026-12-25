import Link from 'next/link'
import { StructuredData } from '@/frontend/components/structured-data'
import { PageIntro, ButtonLink } from '@/frontend/components/ui'
import styles from '@/frontend/components/service-landing.module.css'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { accountingConsulting as service } from '@/shared/accounting-consulting'
import { localizedPath } from '@/shared/i18n'
import { indonesiaIT } from '@/shared/it-service-area'

export async function generateMetadata() {
  const en = await getLocale() === 'en'
  return localizedPageMeta(en ? service.titleEn : service.title, en ? service.descriptionEn : service.description, service.path)
}

const scope = [
  {
    id: ['Alur transaksi dan pembagian akses', 'Petakan penjualan, pembelian, kas, dan persediaan yang perlu dicatat. Sepakati siapa yang membuat transaksi, meninjau, dan menyetujui perubahan.'],
    en: ['Transaction workflows and access', 'Map the sales, purchases, cash movements, and inventory records you need. Agree on who creates entries, reviews them, and approves changes.'],
  },
  {
    id: ['Migrasi data dan saldo awal', 'Tinjau contoh data lama, petakan daftar akun dan data master, lalu uji perpindahan dengan satu periode contoh sebelum memindahkan operasional.'],
    en: ['Data migration and opening balances', 'Review samples from the current system, map accounts and master data, and test the migration on a sample period before switching operations.'],
  },
  {
    id: ['Laporan, pengujian, dan serah terima', 'Sepakati laporan yang dipakai tim, uji alur transaksi harian, dan tentukan kebutuhan pelatihan dan dukungan saat serah terima.'],
    en: ['Reporting, testing, and handover', 'Agree on which reports the team needs, test everyday transactions, and define training and support for handover.'],
  },
] as const

export default async function Page() {
  const locale = await getLocale()
  const en = locale === 'en'
  const path = (href: string) => localizedPath(href, locale)
  const url = (href: string) => new URL(path(href), siteURL()).href
  const title = en ? service.titleEn : service.title
  const description = en ? service.descriptionEn : service.description
  const contact = path(`/kontak?${new URLSearchParams({ layanan: service.service })}#konsultasi-form`)
  const action = en ? 'Discuss your accounting system' : 'Diskusikan sistem akuntansi'

  return <>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [{
      '@type': 'Service', '@id': url(service.path) + '#service', name: title, description, url: url(service.path),
      serviceType: title, areaServed: indonesiaIT.area,
      provider: { '@id': siteURL() + '/#organization' },
    }, {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Beranda', item: url('/') },
        { '@type': 'ListItem', position: 2, name: indonesiaIT.title[locale], item: url(indonesiaIT.path) },
        { '@type': 'ListItem', position: 3, name: title, item: url(service.path) },
      ],
    }] }}/>
    <PageIntro photo="contact" title={title} copy={description}><ButtonLink href={contact}>{action}</ButtonLink></PageIntro>
    <div className={`wrap page-content ${styles.content}`}>
      <section className={styles.split}>
        <h2>{en ? 'Plan the rollout with your team' : 'Rencanakan penerapan bersama tim Anda'}</h2>
        <dl className={styles.options}>{scope.map(item => <div key={item.id[0]}><dt>{item[locale][0]}</dt><dd>{item[locale][1]}</dd></div>)}</dl>
      </section>
      <section className={styles.split}>
        <h2>{en ? 'Start with your current process' : 'Mulai dari proses yang sudah berjalan'}</h2>
        <div className="prose">
          <p>{en ? 'Bring a sample report with anonymised figures, a list of teams who need access, and the name of any system you already use. Initial consultations are available online across Indonesia.' : 'Siapkan contoh laporan dengan angka yang sudah disamarkan, daftar tim yang perlu akses, dan nama aplikasi yang sedang dipakai. Konsultasi awal bisa dilakukan online dari seluruh Indonesia.'}</p>
          <p><Link href={path(service.profilePath)}>{en ? 'Meet Marhakim, Wasla’s accounting consultant' : 'Kenali Marhakim, konsultan akuntansi Wasla'}</Link></p>
          <ButtonLink href={contact}>{action}</ButtonLink>
        </div>
      </section>
    </div>
  </>
}
