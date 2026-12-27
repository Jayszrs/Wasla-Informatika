import Link from 'next/link'
import { getProjects, getSettings, serviceBySlug } from '@/backend/cms'
import { ServerTranslation } from '@/frontend/components/server-translation'
import { StructuredData } from '@/frontend/components/structured-data'
import { ButtonLink, PageIntro } from '@/frontend/components/ui'
import { getLocale } from '@/frontend/lib/locale'
import { bekasiWebsiteProjects, bekasiWebsiteSEO, localizedPageMeta, siteURL } from '@/frontend/lib/seo'
import { localizedPath, translate } from '@/shared/i18n'
import { formatRupiah, hasPublicPackagePrice, websitePackages } from '@/shared/website-packages'
import { localServicePages } from '@/frontend/lib/local-service-pages'
import styles from '@/frontend/components/service-landing.module.css'

const { title, description, path } = bekasiWebsiteSEO

export async function generateMetadata() {
  return localizedPageMeta(title, description, path)
}

export default async function Page() {
  const [locale, projects, service, settings] = await Promise.all([getLocale(), getProjects(), serviceBySlug('website-development'), getSettings()])
  const url = `${siteURL()}${localizedPath(path, locale)}`
  const examples = bekasiWebsiteProjects.flatMap(slug => projects.docs.find(project => project.slug === slug && !project.isConcept) ?? [])
  const plans = (settings.websitePackages ?? websitePackages).filter(plan => plan.slug !== 'undangan-digital' && ['Website Development', 'Web Application'].includes(plan.service))
  const consultationHref = service ? `/kontak?layanan=${encodeURIComponent(service.title)}` : '/kontak'

  return <ServerTranslation><>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      {
        '@type': 'Service', '@id': `${url}#service`, name: translate(title, locale), description: translate(description, locale), url,
        serviceType: translate('Jasa Pembuatan Website', locale), provider: { '@id': `${siteURL()}/#organization` },
        areaServed: [{ '@type': 'City', name: 'Kota Bekasi' }, { '@type': 'AdministrativeArea', name: 'Kabupaten Bekasi' }],
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: translate('Beranda', locale), item: `${siteURL()}${localizedPath('/', locale)}` },
          { '@type': 'ListItem', position: 2, name: translate(title, locale), item: url },
        ],
      },
    ] }}/>
    <PageIntro photo="portfolio" title={title} copy={description}><ButtonLink href={consultationHref}>Konsultasikan website Anda</ButtonLink></PageIntro>
    <div className={`wrap page-content ${styles.content}`}>
      <section className={styles.split}>
        <h2>Pilih website sesuai tujuan bisnis Anda</h2>
        <dl className={styles.options}>
          <div><dt>Landing page untuk promosi</dt><dd>Tampilkan satu penawaran, jelaskan manfaatnya, lalu arahkan pengunjung ke WhatsApp atau formulir permintaan penawaran.</dd></div>
          <div><dt>Website company profile dan CMS</dt><dd>Tampilkan profil, layanan, portofolio, dan kontak. Jika tim Anda rutin mengganti isi, CMS memberi staf akses untuk memperbarui halaman.</dd></div>
          <div><dt>Katalog produk dan toko online</dt><dd>Susun kategori, foto dan spesifikasi produk. Integrasi keranjang, pembayaran, atau pemesanan dibahas sesuai alur penjualan Anda.</dd></div>
        </dl>
      </section>
      {plans.length > 0 && <section className={styles.split}>
        <h2>Harga pembuatan website</h2>
        <div>
          <dl className={styles.prices}>{plans.map(plan => <div key={plan.slug}>
            <dt>{plan.name}<span>{plan.cms}</span></dt>
            <dd><strong>{hasPublicPackagePrice(plan) ? `${plan.startingPrice ? `${translate('Mulai dari', locale)} ` : ''}${formatRupiah(plan.price)}` : 'Sesuai budget Anda'}</strong></dd>
          </div>)}</dl>
          <Link className={styles.packagesLink} href="/paket-website">Lihat rincian paket website</Link>
        </div>
      </section>}
      {examples.length > 0 && <section className={styles.split}>
        <h2>Contoh website di Bekasi</h2>
        <ul className={styles.examples}>{examples.map(project => <li key={project.id}>
          <Link href={`/portofolio/${project.slug}`}>{project.title}</Link>
          <p>{project.excerpt}</p>
        </li>)}</ul>
      </section>}
      <section className={styles.split}>
        <h2>Persiapan dan peluncuran website</h2>
        <div className="prose">
          <p>Biaya pembuatan website mengikuti jumlah halaman, kesiapan materi, kebutuhan CMS, serta integrasi. Domain, hosting dan pemeliharaan dibahas dalam penawaran. Siapkan tujuan, contoh referensi, dan materi yang sudah tersedia untuk konsultasi awal.</p>
          <p>Dalam persiapan peluncuran, kita membahas pengujian tampilan ponsel, kepemilikan akses, dan SEO dasar seperti judul halaman, tautan internal, dan sitemap.</p>
          <ul>
            {!plans.length && <li><Link href="/paket-website">Lihat paket dan harga pembuatan website</Link></li>}
            <li><Link href="/layanan/website-development">Pelajari cakupan pengembangan website</Link></li>
            <li><Link href={localServicePages.systemsBekasi.path}>{localServicePages.systemsBekasi.title[locale]}</Link></li>
            <li><Link href="/cara-membuat-website">Baca panduan cara membuat website</Link></li>
          </ul>
          <ButtonLink href={consultationHref}>Diskusikan kebutuhan</ButtonLink>
        </div>
      </section>
    </div>
  </></ServerTranslation>
}
