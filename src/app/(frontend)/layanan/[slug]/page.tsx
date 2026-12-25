import { ServerTranslation } from '@/frontend/components/server-translation'
import { notFound } from 'next/navigation'
import { getTeam, serviceBySlug } from '@/backend/cms'
import { PageIntro, Content, CTA, ButtonLink } from '@/frontend/components/ui'
import { CharacterIcon } from '@/frontend/components/character-icon'
import { localizedPageMeta, serviceSEO, serviceAreas, siteURL } from '@/frontend/lib/seo'
import { localServicePages } from '@/frontend/lib/local-service-pages'
import { StructuredData } from '@/frontend/components/structured-data'
import Link from 'next/link'
import { seoImageSource } from '@/shared/media'
import { getLocale } from '@/frontend/lib/locale'
import { localizedPath, translate } from '@/shared/i18n'
import { networkSecuritySlug, subandri, subandriPath } from '@/shared/network-security'
import { indonesiaIT } from '@/shared/it-service-area'
import { accountingConsulting } from '@/shared/accounting-consulting'
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props) { const { slug } = await params; const s = await serviceBySlug(slug); return s ? localizedPageMeta(s.seo?.title || serviceSEO[s.slug]?.title || s.title, s.seo?.description || serviceSEO[s.slug]?.description || s.excerpt, `/layanan/${s.slug}`, seoImageSource(s.seo?.image)) : {} }
export default async function Page({ params }: Props) {
  const locale = await getLocale()
  const service = await serviceBySlug((await params).slug); if (!service) notFound()
  const focus = serviceSEO[service.slug]
  const isNetworkSecurity = service.slug === networkSecuritySlug
  const localPages = Object.values(localServicePages).filter(page => page.service === service.slug)
  const specialist = isNetworkSecurity && (await getTeam()).docs.find(person => person.name.trim().toLowerCase() === subandri.name.toLowerCase())
  const title = focus?.title || (isNetworkSecurity ? 'Jasa Network & Cyber Security' : service.title)
  const remote = Boolean(focus) || service.slug === 'web-application'
  const areaServed: { '@type': string; name: string }[] = serviceAreas.map(name => ({ '@type': 'City', name }))
  if (remote) areaServed.push(indonesiaIT.area)
  const url = `${siteURL()}${localizedPath(`/layanan/${service.slug}`, locale)}`
  return <ServerTranslation>{<>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Service', '@id': `${url}#service`, name: translate(title, locale), description: translate(focus?.description || service.excerpt, locale), url, serviceType: translate(service.slug === 'custom-software' ? 'Jasa Pembuatan Software' : service.title, locale),
        provider: { '@id': `${siteURL()}/#organization` }, areaServed },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: translate('Beranda', locale), item: `${siteURL()}${localizedPath('/', locale)}` },
        { '@type': 'ListItem', position: 2, name: translate('Layanan', locale), item: `${siteURL()}${localizedPath('/tentang-kami#layanan', locale)}` },
        { '@type': 'ListItem', position: 3, name: translate(title, locale), item: url },
      ] },
    ] }}/>
    <PageIntro photo={/photo|video|creative/.test(service.slug) ? 'packages' : 'portfolio'} title={title} copy={focus?.description || service.excerpt}><ButtonLink href={`/kontak?layanan=${encodeURIComponent(service.title)}`} arrow>Diskusikan kebutuhan</ButtonLink></PageIntro>
    <section className="wrap page-content"><div className="detail-grid"><aside className="detail-sidebar"><div><strong>Fokus layanan</strong>{service.category}</div><div className="service-illustration"><CharacterIcon subject={service.slug}/></div></aside><div className="detail-body">
      <Content data={service.content}/>
      {focus && <section className="prose"><h2>{service.slug === 'website-development' ? 'Buat website sesuai kebutuhan bisnis Anda' : service.slug === 'custom-software' ? 'Software yang mengikuti alur kerja tim Anda' : 'Kapan bisnis membutuhkan IT consultant?'}</h2>
        {service.slug === 'website-development' ? <>
          <p>Landing page cocok untuk satu penawaran atau kampanye. Website company profile membantu calon pelanggan mengenal layanan dan menghubungi bisnis Anda. Jika staf perlu memperbarui konten sendiri, kita bisa membahas CMS; jika ada proses operasional khusus, pertimbangkan aplikasi web.</p>
          <p>Siapkan tujuan website, target pengguna, daftar halaman, materi tulisan dan foto, serta kebutuhan formulir atau integrasi. Alur kerja mencakup pembahasan kebutuhan, desain, pengembangan, pengujian, dan persiapan peluncuran. Jadwal, revisi, pengelolaan domain, hosting, serta pemeliharaan ditetapkan dalam penawaran.</p>
          <h2>{locale === 'en' ? 'Examples of websites by Wasla' : 'Contoh website yang dibuat Wasla'}</h2>
          <ul>
            <li><Link href="/portofolio/mahameru-baja-indonesia">Mahameru Baja Indonesia</Link>{locale === 'en' ? ' presents its steel products and services on a company website.' : ' menampilkan produk baja dan layanannya lewat website company profile.'}</li>
            <li><Link href="/portofolio/sit-permata-hati-bekasi">SIT Permata Hati Bekasi</Link>{locale === 'en' ? ' provides school information and admissions guidance for parents.' : ' menyediakan informasi sekolah dan panduan penerimaan siswa untuk orang tua.'}</li>
            <li><Link href="/portofolio/cimuning-e-katalog">Cimuning E-Katalog</Link>{locale === 'en' ? ' makes local businesses and their products easier to find.' : ' membantu pengunjung menemukan usaha dan produk lokal.'}</li>
          </ul>
          <p>Lihat <Link href="/paket-website">paket dan harga pembuatan website</Link>, <Link href="/portofolio">contoh project Wasla</Link>, atau baca <Link href="/cara-membuat-website">panduan cara membuat website</Link> sebelum konsultasi.</p>
          <p><Link href="/jasa-pembuatan-website-bekasi">Jasa pembuatan website Bekasi dan contoh project lokal</Link></p>
          <p>Untuk kebutuhan proses internal dan integrasi data, pelajari <Link href="/layanan/custom-software">jasa pembuatan software</Link>.</p>
        </> : service.slug === 'custom-software' ? <>
          <p>Software custom dirancang ketika proses bisnis membutuhkan alur yang lebih khusus daripada website informasi. Contohnya pencatatan transaksi dan stok, penugasan tim, persetujuan dokumen, dashboard operasional, atau pertukaran data antarsistem. Fitur dan platform dipilih dari kebutuhan pengguna, bukan dari daftar teknologi semata.</p>
          <h2>Apa yang perlu disiapkan sebelum membuat software?</h2>
          <p>Ceritakan proses kerja saat ini, hambatan yang berulang, siapa yang memakai sistem, dan data yang perlu dikelola. Sertakan contoh formulir atau laporan, pembagian hak akses, aplikasi yang perlu dihubungkan, serta prioritas fitur. Hindari mengirim data pribadi atau kredensial pada konsultasi awal.</p>
          <h2>Dari kebutuhan sampai pengujian dan peluncuran</h2>
          <p>Kita menyepakati ruang lingkup dan alur pengguna, merancang antarmuka, lalu mengembangkan fungsi secara bertahap. Setiap tahap ditinjau bersama sebelum dilanjutkan. Pengujian mencakup alur utama, validasi masukan, serta pembatasan akses sesuai peran. Migrasi data, dokumentasi, pelatihan, dan pemeliharaan ditentukan dalam penawaran.</p>
          <h2>Berapa biaya dan waktu pembuatan software?</h2>
          <p>Estimasi bergantung pada jumlah alur kerja, peran pengguna, kebutuhan integrasi, kondisi data awal, dan tahapan rilis. Prioritas dapat dibagi menjadi versi awal dan pengembangan lanjutan. Biaya, jadwal, revisi, kepemilikan kode, serta dukungan setelah peluncuran dibahas sebelum pekerjaan dimulai.</p>
          <p>Lihat konteks pekerjaan melalui <Link href="/portofolio/surat-pengantar-digital-cimuning">Surat Pengantar Digital Cimuning</Link> dan <Link href="/portofolio/penggajian-wasla">demo Sistem Penggajian Wasla</Link>.</p>
          <p>Untuk sistem melalui browser, lihat <Link href="/layanan/web-application">pengembangan aplikasi web</Link>. Jika kebutuhannya profil bisnis dan halaman promosi, pelajari <Link href="/layanan/website-development">jasa pembuatan website</Link>.</p>
          <p><Link href={accountingConsulting.path}>{locale === 'en' ? 'Consulting and implementation for accounting workflows' : 'Konsultasi dan implementasi untuk alur akuntansi'}</Link></p>
        </> : <>
          <p>Konsultasi membantu ketika Anda ingin membuat website atau aplikasi, memilih teknologi, menghubungkan sistem yang terpisah, atau menyusun prioritas pengembangan. Mulai dari masalah yang dialami tim, perangkat yang digunakan, batasan anggaran, dan hasil yang ingin dicapai.</p>
          <p>Kita membahas alur kerja saat ini, kebutuhan pengguna, pilihan solusi, dan tahapan implementasi. Kebutuhan akses, dokumentasi, serta hasil konsultasi disepakati sebelum pekerjaan dimulai. Pengembangan sistem dapat dibahas sebagai lingkup lanjutan.</p>
          <p>Jika kebutuhannya sudah mengarah pada situs bisnis, lihat <Link href="/layanan/website-development">jasa pembuatan website</Link>. Untuk alur operasional khusus, pelajari <Link href="/layanan/web-application">pengembangan aplikasi web</Link> atau <Link href="/layanan/custom-software">jasa pembuatan software</Link>.</p>
        </>}
        <h2>Melayani Jakarta, Bogor, Depok, Tangerang, dan Bekasi</h2>
        <p>Kami menerima kebutuhan project dari seluruh Jabodetabek. Sampaikan lokasi bisnis, target pengguna, dan ruang lingkup pekerjaan saat konsultasi agar cara koordinasi serta kebutuhan pertemuan dapat disepakati bersama.</p>
        {localPages.length > 0 && <ul>{localPages.map(page => <li key={page.path}><Link href={page.path}>{page.title[locale]}</Link></li>)}</ul>}
      </section>}
      {remote && <section className="prose">
        <h2>{locale === 'en' ? 'Online consultations across Indonesia' : 'Konsultasi online untuk seluruh Indonesia'}</h2>
        <p>{locale === 'en' ? 'Share your city, the people who will use the website or system, and your target date. We can discuss scope, review milestones, and prepare handover online.' : 'Sampaikan kota, siapa yang akan memakai website atau sistem, dan target peluncuran. Pembahasan kebutuhan, peninjauan pengerjaan, dan serah terima bisa dikoordinasikan secara online.'}</p>
        <Link href={indonesiaIT.path}>{locale === 'en' ? 'Explore nationwide IT services' : 'Lihat layanan IT seluruh Indonesia'}</Link>
      </section>}
      {!!service.deliverables?.length && <section><h2>Ruang lingkup yang bisa dibahas.</h2><ul className="deliverables">{service.deliverables.map(d => <li key={d.id}>{d.item}</li>)}</ul><p>Rincian hasil kerja disepakati sesuai konteks dan kebutuhan proyek.</p></section>}
      {specialist && <section className="prose">
        <h2><Link href={subandriPath}>{specialist.name}</Link></h2>
        <p>{specialist.biography}</p>
        <Link href={subandriPath}>Lihat pengalaman & kontak</Link>
      </section>}
    </div></div></section><CTA title="Mari temukan bentuk solusi Anda."/>
  </>}</ServerTranslation>
}
