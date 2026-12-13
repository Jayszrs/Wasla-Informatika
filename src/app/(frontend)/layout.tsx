import type { Metadata } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import Image from 'next/image'
import { getNavigation, getSettings, getTeam, getServices } from '@/backend/cms'
import { NavigationBar } from '@/frontend/components/navigation'
import { validPublicLink } from '@/shared/validation'
import { teamContacts } from '@/shared/contacts'
import { WhatsAppIcon } from '@/frontend/components/contact-cards'
import { homeSEO, serviceAreas, siteURL } from '@/frontend/lib/seo'
import { StructuredData } from '@/frontend/components/structured-data'
import { SiteMeasurements } from '@/frontend/components/site-measurements'
import { getLocale } from '@/frontend/lib/locale'
import { LocaleProvider, Translation } from '@/frontend/components/locale-provider'
import { IntroductionFilm } from '@/frontend/components/brand-films'
import { translate } from '@/shared/i18n'
import './globals.css'

const poppins = localFont({ src: [
  { path: '../../../public/fonts/Poppins-Light.ttf', weight: '300', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Regular.ttf', weight: '400', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Medium.ttf', weight: '500', style: 'normal' },
  { path: '../../../public/fonts/Poppins-SemiBold.ttf', weight: '600', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Bold.ttf', weight: '700', style: 'normal' },
], variable: '--font-poppins', display: 'swap' })
export const dynamic = 'force-dynamic'
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return {
    metadataBase: new URL(siteURL()),
    applicationName: 'Wasla Informatika',
    manifest: '/site.webmanifest',
    title: { default: `Wasla Informatika | ${translate(homeSEO.title, locale)}`, template: '%s | Wasla Informatika' },
    description: translate(homeSEO.description, locale),
    openGraph: { type: 'website', locale: locale === 'en' ? 'en_US' : 'id_ID', siteName: 'Wasla Informatika', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image' }, robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    icons: {
      icon: [{ url: '/favicon.ico', type: 'image/x-icon', sizes: '48x48' }, { url: '/images/brand/favicon-orbit.png', type: 'image/png', sizes: '128x128' }, { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' }],
      apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
    },
  }
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const [settings, nav, team, services] = await Promise.all([getSettings(), getNavigation(), getTeam(), getServices()])
  const contacts = teamContacts(team.docs)
  const publicLinks = nav.links?.filter(l => l.enabled && validPublicLink(l.href)) || []
  const footerServices = [['website-development', 'Jasa Pembuatan Website'], ['custom-software', 'Jasa Pembuatan Software'], ['network-cyber-security', 'Network & Cyber Security'], ['it-consultation', 'Jasa IT Consultant'], ['web-application', 'Pembuatan Aplikasi'], ['ui-ux-design', 'Desain UI/UX'], ['photography', 'Fotografi Wedding & Wisuda'], ['video-editing', 'Video Editing'], ['creative-editing', 'Desain Grafis & Photo Editing']].filter(([slug]) => services.docs.some(service => service.slug === slug))
  return <html lang={locale} className={poppins.variable} id="top" data-scroll-behavior="smooth"><body><LocaleProvider locale={locale}>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': `${siteURL()}/#organization`, name: 'Wasla Informatika', alternateName: 'Wasla', url: `${siteURL()}/`, description: translate(homeSEO.description, locale),
        logo: { '@type': 'ImageObject', '@id': `${siteURL()}/#logo`, url: `${siteURL()}/icons/icon-512.png`, contentUrl: `${siteURL()}/icons/icon-512.png`, width: 512, height: 512, caption: 'Wasla Informatika' },
        areaServed: serviceAreas.map(name => ({ '@type': 'City', name })),
        ...(settings.email ? { email: settings.email } : {}),
        ...(settings.socials?.length ? { sameAs: settings.socials.filter(s => validPublicLink(s.url) && s.url.startsWith('https://')).map(s => s.url) } : {}),
      },
      { '@type': 'WebSite', '@id': `${siteURL()}/#website`, name: 'Wasla Informatika', alternateName: 'Wasla', url: `${siteURL()}/`, inLanguage: ['id-ID', 'en-US'], publisher: { '@id': `${siteURL()}/#organization` } },
    ] }}/>
    <Translation><a className="skip-link" href="#main">Langsung ke konten</a></Translation>
    <NavigationBar settings={settings} navigation={nav}/>
    <IntroductionFilm/>
    <main id="main">{children}</main>
    <Translation><footer className="site-footer"><div className="footer-art" aria-hidden="true"><Image src="/images/campaign/digital-transformation.webp" alt="" fill sizes="100vw"/><Image className="footer-characters" src="/images/campaign/workflow-characters.webp" alt="" width={880} height={660} sizes="(max-width: 600px) 85vw, 520px"/></div><div className="wrap">
      <div className="footer-top"><div className="footer-statement"><Link className="footer-brand" href="/" aria-label="Wasla Informatika"><Image src="/images/brand/wasla-orbit.webp" alt="" width={55} height={35}/><span className="footer-wordmark">wasla<span>informatika</span></span></Link><p>{homeSEO.introduction}</p>{settings.email && <a className="footer-email" href={`mailto:${settings.email}`}>{settings.email}</a>}{settings.address && <address>{settings.address}</address>}</div>
        <div className="footer-contact"><h2>Hubungi Kami</h2>{contacts.map(person => <a href={person.href} key={person.id} target="_blank" rel="noopener noreferrer"><strong>{person.name}</strong><span>{person.role}</span><span className="footer-phone">{person.phone}</span></a>)}</div>
        <nav className="footer-services" aria-label="Layanan footer"><h2>Layanan Kami</h2>{footerServices.map(([slug, label]) => <Link key={slug} href={`/layanan/${slug}`}>{label}</Link>)}<Link href="/layanan">Creative Digital Agency</Link><Link href="/paket-website">Paket Website</Link></nav>
        <nav className="footer-explore" aria-label="Navigasi footer"><h2>Jelajahi Wasla</h2><Link href="/">Beranda</Link>{publicLinks.map(l => <Link key={l.id || l.href} href={l.href}>{l.label}</Link>)}<Link href="/cara-membuat-website">Cara membuat website</Link>{!publicLinks.some(l => l.href === '/e-learning') && <Link href="/e-learning">E-learning</Link>}{!publicLinks.some(l => l.href === '/kontak') && <Link href="/kontak">Kontak</Link>}{!!settings.socials?.filter(s => validPublicLink(s.url)).length && <div className="footer-socials"><h2>Sosial Media Kami</h2>{settings.socials.filter(s => validPublicLink(s.url)).map(s => <a key={s.id || s.url} href={s.url} rel="noopener noreferrer">{s.label}</a>)}</div>}</nav>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Wasla Informatika</span><div><Link href="/privasi">Privasi</Link><a href="#top">Kembali ke atas</a></div></div>
    </div></footer></Translation>
    <Translation><Link className="floating-contact" href="/kontak#tim-kontak" aria-label="Pilih kontak WhatsApp"><WhatsAppIcon size={32}/></Link></Translation>
    {process.env.VERCEL === '1' && <SiteMeasurements/>}
  </LocaleProvider></body></html>
}
