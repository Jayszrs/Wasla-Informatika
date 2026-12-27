import { ServerTranslation } from '@/frontend/components/server-translation'
import { websitePackages } from '@/shared/website-packages'
import { getServices, getSettings, getTeam } from '@/backend/cms'
import { PageIntro } from '@/frontend/components/ui'
import { ContactForm } from '@/frontend/components/contact-form'
import { ContactCards } from '@/frontend/components/contact-cards'
import { teamContacts, waslaOffice, waslaOfficeMap } from '@/shared/contacts'
import { Arrow } from '@/frontend/components/icons'
import { DivisionStructure } from '@/frontend/components/division-structure'
import { SocialGallery } from '@/frontend/components/social-gallery'
import { localizedPageMeta } from '@/frontend/lib/seo'
import { getLocale } from '@/frontend/lib/locale'
import { translate } from '@/shared/i18n'
import { isYearEndPromoActive, yearEndPromo } from '@/shared/year-end-promo'

export async function generateMetadata() { return localizedPageMeta('Kontak & Konsultasi', 'Diskusikan pembuatan website, pengembangan software, serta network dan cyber security dengan tim Wasla Informatika.', '/kontak') }
export default async function Page({ searchParams }: { searchParams: Promise<{ layanan?: string; paket?: string; promo?: string }> }) {
  const locale = await getLocale()
  const [services, settings, team, params] = await Promise.all([getServices(), getSettings(), getTeam(), searchParams])
  const contacts = teamContacts(team.docs)
  const campaign = params.promo === yearEndPromo.slug && isYearEndPromoActive()
  const plan = (settings.websitePackages ?? websitePackages).find(item => item.slug === params.paket)
  const planMessage = plan?.slug === 'undangan-digital'
    ? locale === 'en'
      ? 'I would like to order a Digital Invitation. Here are the event date and the theme I have in mind:'
      : 'Saya ingin memesan Undangan Digital. Berikut tanggal acara dan tema yang saya inginkan:'
    : !plan ? '' : locale === 'en'
    ? `I am interested in the ${translate(plan.name, locale)} package. My project requirements and estimated budget are:`
    : `Saya tertarik dengan paket ${plan.name}. Berikut kebutuhan project dan kisaran anggaran saya:`
  const packageMessage = campaign
    ? locale === 'en' ? 'I’m interested in the year-end website offer. My website requirements and estimated budget are:' : 'Saya tertarik dengan promo website akhir tahun. Berikut kebutuhan website dan kisaran anggaran saya:'
    : planMessage
  return <ServerTranslation>{<>
    <PageIntro photo="contact" title="Mari terhubung." copy="Rekan diskusi untuk setiap kebutuhan digital Anda."/>
    <section className="wrap office-location" aria-labelledby="office-title">
      <div>
        <h2 id="office-title">{waslaOffice.name}</h2>
        <address>{waslaOffice.streetAddress}<br/>{waslaOffice.addressLocality}, {waslaOffice.addressRegion}</address>
        <a className="text-link" href={waslaOfficeMap.search} target="_blank" rel="noopener noreferrer">{locale === 'en' ? 'Open in Google Maps' : 'Buka di Google Maps'}<Arrow diagonal/></a>
      </div>
      <iframe src={waslaOfficeMap.embed} title={`Google Maps · ${waslaOffice.name}`} loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade"/>
    </section>
    <section className="wrap contact-directory" id="tim-kontak"><div className="contact-heading"><h2>Kontak WhatsApp Wasla.</h2><p>Pilih Jaelani untuk konsultasi teknis atau Pak Amat untuk membahas project dan anggaran.</p></div><ContactCards contacts={contacts}/></section>
    <div className="wrap contact-team"><DivisionStructure contacts={contacts} members={team.docs}/></div>
    <section className="wrap contact-section" id="konsultasi-form"><aside className="contact-note"><h2>Mulai dari cerita Anda.</h2>{campaign && <p className="contact-promo"><strong>Promo website akhir tahun</strong><br/>Penawaran disesuaikan dengan kebutuhan dan anggaran Anda.</p>}<p>Belum memiliki brief lengkap? Ceritakan kebutuhan Anda, pilih kontak, lalu lanjutkan percakapan melalui WhatsApp setelah ringkasan tersimpan.</p>{settings.email && <a href={`mailto:${settings.email}`}>{settings.email}<Arrow diagonal/></a>}{settings.address && <p>{settings.address}</p>}<p>Lingkup, jadwal, dan biaya dibahas bersama setelah kebutuhan project dipahami.</p></aside><ContactForm services={services.docs.map(service => service.title)} initialService={campaign ? yearEndPromo.service : plan?.service || params.layanan} initialMessage={packageMessage} contacts={contacts}/></section>
    <SocialGallery settings={settings} locale={locale}/>
  </>}</ServerTranslation>
}
