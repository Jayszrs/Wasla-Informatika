import { ServerTranslation } from '@/frontend/components/server-translation'
import { getSettings } from '@/backend/cms'
import { WebsitePackages } from '@/frontend/components/website-packages'
import { PageIntro, CTA, TextLink } from '@/frontend/components/ui'
import { bekasiWebsiteSEO, localizedPageMeta } from '@/frontend/lib/seo'
import { getLocale } from '@/frontend/lib/locale'
import { isYearEndPromoActive, yearEndPromo } from '@/shared/year-end-promo'
import { ButtonLink } from '@/frontend/components/ui'

export async function generateMetadata() { return localizedPageMeta('Harga Website & Undangan Digital', 'Website mulai Rp50.000 dan undangan digital Rp5.000 per undangan. Bandingkan paket website, fotografi, dan video editing dari Wasla Informatika.', '/paket-website') }
export default async function Page() {
  const [settings, locale] = await Promise.all([getSettings(), getLocale()])
  const en = locale === 'en'
  const active = isYearEndPromoActive()
  const terms = en ? [
    'Send a website consultation request by 31 December 2026 (WIB).',
    'Share your planned budget, goals and priority features so we can prepare a tailored quotation.',
    'Work begins once the final price, features, domain, hosting, revisions and delivery date are agreed.',
  ] : [
    'Ajukan konsultasi pembuatan website paling lambat 31 Desember 2026 WIB.',
    'Sampaikan anggaran, tujuan, dan fitur utama agar tim Wasla bisa menyusun penawaran yang sesuai.',
    'Pengerjaan dimulai setelah biaya akhir, fitur, domain, hosting, revisi, dan jadwal disepakati.',
  ]
  return <ServerTranslation><>
    <PageIntro photo="packages" title="Paket layanan." copy={en ? 'Websites, digital invitations, photography and video editing for your business and events.' : 'Website, undangan digital, fotografi, dan video editing untuk bisnis dan acara Anda.'}/>
    <WebsitePackages packages={settings.websitePackages} standalone/>
    <section className="wrap promo-terms" id="syarat-promo" aria-labelledby="promo-terms-title">
      <h2 id="promo-terms-title">{en ? 'Year-end website offer terms' : 'Syarat promo website akhir tahun'}</h2>
      {active ? <><ul>{terms.map(term => <li key={term}>{term}</li>)}</ul><ButtonLink href={yearEndPromo.href}>{en ? 'Discuss your website budget' : 'Bahas anggaran website'}</ButtonLink></> :
        <p>{en ? 'The 2026 offer has ended. Contact Wasla for a website quotation.' : 'Promo tahun 2026 sudah selesai. Hubungi Wasla untuk penawaran website.'}</p>}
    </section>
    <div className="wrap"><TextLink href={bekasiWebsiteSEO.path}>Jasa pembuatan website Bekasi dan contoh project lokal</TextLink></div>
    <CTA title="Kita mulai dari kebutuhan Anda."/>
  </></ServerTranslation>
}
