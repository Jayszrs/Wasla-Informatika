import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import Image from 'next/image'
import workflowCharacters from '../../../public/images/campaign/workflow-characters.webp'
import { getNavigation, getSettings, getTeam } from '@/backend/cms'
import { headers } from 'next/headers'
import { NavigationBar } from '@/frontend/components/navigation'
import { validPublicLink } from '@/shared/validation'
import { homeSEO, serviceAreas, siteURL } from '@/frontend/lib/seo'
import { StructuredData } from '@/frontend/components/structured-data'
import { SiteMeasurements } from '@/frontend/components/site-measurements'
import { getLocale } from '@/frontend/lib/locale'
import { LocaleProvider, Translation } from '@/frontend/components/locale-provider'
import { IntroductionFilm } from '@/frontend/components/brand-films'
import { SupportWidget } from '@/frontend/components/support-widget'
import { supportPlans } from '@/frontend/components/nara-replies'
import { teamContacts, waslaOffice, waslaOfficeMap } from '@/shared/contacts'
import { isYearEndPromoActive } from '@/shared/year-end-promo'
import { indonesiaIT } from '@/shared/it-service-area'
import { localizedPath } from '@/shared/i18n'
import './globals.css'
import './refresh.css'
import './public-surfaces.css'

const poppins = localFont({ src: [
  { path: '../../../public/fonts/Poppins-Light.woff2', weight: '300', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Regular.woff2', weight: '400', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Medium.woff2', weight: '500', style: 'normal' },
  { path: '../../../public/fonts/Poppins-SemiBold.woff2', weight: '600', style: 'normal' },
  { path: '../../../public/fonts/Poppins-Bold.woff2', weight: '700', style: 'normal' },
], variable: '--font-poppins', display: 'swap' })
const jakarta = localFont({
  src: '../../../public/fonts/PlusJakartaSans-Latin.woff2',
  weight: '200 800',
  variable: '--font-jakarta',
  display: 'swap',
})
export const dynamic = 'force-dynamic'
export const viewport: Viewport = { viewportFit: 'cover' }
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  return {
    metadataBase: new URL(siteURL()),
    applicationName: 'Wasla Informatika',
    manifest: '/site.webmanifest',
    title: { default: `Wasla Informatika | ${locale === 'en' ? homeSEO.titleEn : homeSEO.title}`, template: '%s | Wasla Informatika' },
    description: locale === 'en' ? homeSEO.descriptionEn : homeSEO.description,
    openGraph: { type: 'website', locale: locale === 'en' ? 'en_US' : 'id_ID', siteName: 'Wasla Informatika', images: ['/opengraph-image'] },
    twitter: { card: 'summary_large_image' }, robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    icons: {
      icon: [{ url: '/favicon.ico', type: 'image/x-icon', sizes: '48x48' }, { url: '/images/brand/favicon-orbit.png', type: 'image/png', sizes: '96x96' }, { url: '/icons/icon-192.png', type: 'image/png', sizes: '192x192' }],
      apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
    },
  }
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  const [settings, nav, requestHeaders, team] = await Promise.all([getSettings(), getNavigation(), headers(), getTeam()])
  const socials = settings.socials?.filter(s => validPublicLink(s.url)) ?? []
  const contacts = teamContacts(team.docs).map(({ id, name, href }) => ({ id, name, href }))
  const en = locale === 'en'
  const path = (href: string) => localizedPath(href, locale)
  return <html lang={locale} className={`${poppins.variable} ${jakarta.variable}`} id="top" data-scroll-behavior="smooth"><body><LocaleProvider locale={locale}>
    <StructuredData data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Organization', '@id': `${siteURL()}/#organization`, name: 'Wasla Informatika', alternateName: 'Wasla', url: `${siteURL()}/`, description: locale === 'en' ? homeSEO.descriptionEn : homeSEO.description, foundingDate: '2026-08',
        logo: { '@type': 'ImageObject', '@id': `${siteURL()}/#logo`, url: `${siteURL()}/icons/icon-512.png`, contentUrl: `${siteURL()}/icons/icon-512.png`, width: 512, height: 512, caption: 'Wasla Informatika' },
        areaServed: serviceAreas.map(name => ({ '@type': 'City', name })),
        location: { '@id': `${siteURL()}/kontak#office` },
        ...(settings.email ? { email: settings.email } : {}),
        ...(settings.socials?.length ? { sameAs: settings.socials.filter(s => validPublicLink(s.url) && s.url.startsWith('https://')).map(s => s.url) } : {}),
      },
      { '@type': 'WebSite', '@id': `${siteURL()}/#website`, name: 'Wasla Informatika', alternateName: 'Wasla', url: `${siteURL()}/`, inLanguage: ['id-ID', 'en-US'], publisher: { '@id': `${siteURL()}/#organization` } },
      { '@type': 'Place', '@id': `${siteURL()}/kontak#office`, name: waslaOffice.name, hasMap: waslaOfficeMap.search,
        address: { '@type': 'PostalAddress', streetAddress: waslaOffice.streetAddress, addressLocality: waslaOffice.addressLocality, addressRegion: waslaOffice.addressRegion, addressCountry: waslaOffice.addressCountry } },
    ] }}/>
    <Translation><a className="skip-link" href="#main">Langsung ke konten</a></Translation>
    <NavigationBar navigation={nav} country={requestHeaders.get('x-vercel-ip-country')}/>
    <IntroductionFilm/>
    <main id="main">{children}</main>
    <footer className="site-footer compact-footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-statement">
            <Link className="footer-brand" href={path('/')} aria-label="Wasla Informatika"><Image src="/images/brand/wasla-orbit.webp" alt="" width={81} height={51} quality={90}/></Link>
            <p>{en ? 'IT services and education from Bekasi, working across Indonesia.' : 'Layanan dan edukasi IT dari Bekasi untuk seluruh Indonesia.'}</p>
            <Link className="footer-email" href={path('/kontak')}>{en ? 'Contact Wasla' : 'Hubungi Wasla'}</Link>
            {socials.length > 0 && <div className="compact-socials" aria-label={en ? 'Social media' : 'Media sosial'}>{socials.map(s => <a href={s.url} key={s.id || s.url}>{s.label}</a>)}</div>}
          </div>
          <nav className="footer-explore" aria-label={en ? 'Services' : 'Layanan'}>
            <h2>{en ? 'Digital services' : 'Layanan digital'}</h2>
            <Link href={path('/jasa-pembuatan-website-bekasi')}>{en ? 'Web development in Bekasi' : 'Jasa pembuatan website Bekasi'}</Link>
            <Link href={path('/layanan/website-development')}>{en ? 'Web development in Greater Jakarta' : 'Jasa pembuatan website Jabodetabek'}</Link>
            <Link href={path(indonesiaIT.path)}>{en ? 'IT services across Indonesia' : 'Jasa IT seluruh Indonesia'}</Link>
            <Link href={path('/layanan/custom-software')}>{en ? 'Custom software development' : 'Jasa pembuatan sistem dan software'}</Link>
            <Link href={path('/paket-website')}>{en ? 'Website packages' : 'Paket website'}</Link>
            <Link href={path('/portofolio')}>{en ? 'Project gallery' : 'Galeri project'}</Link>
          </nav>
          <nav className="footer-explore" aria-label={en ? 'Explore Wasla' : 'Jelajahi Wasla'}>
            <h2>{en ? 'Learn and explore' : 'Belajar dan jelajahi'}</h2>
            <Link href={path('/e-learning')}>{en ? 'Learn coding and IT' : 'Belajar coding dan IT'}</Link>
            <Link href={path('/karier')}>{en ? 'IT jobs and internships' : 'Lowongan IT dan magang'}</Link>
            <Link href={path('/insights')}>{en ? 'Articles' : 'Artikel'}</Link>
            <Link href={path('/film/perkenalan-wasla')}>{en ? 'Wasla films' : 'Film Wasla'}</Link>
            <Link href={path('/tentang-kami')}>{en ? 'About Wasla' : 'Tentang Wasla'}</Link>
          </nav>
          <Image className="footer-spot" src={workflowCharacters} alt="" sizes="(max-width: 620px) 118px, 185px"/>
        </div>
        <div className="footer-bottom"><span>&copy; {new Date().getFullYear()} Wasla Informatika</span><div><Link href={path('/privasi')}>{en ? 'Privacy' : 'Privasi'}</Link><a href="#top">{en ? 'Back to top' : 'Kembali ke atas'}</a></div></div>
      </div>
    </footer>
    <SupportWidget key={locale} contacts={contacts} promoActive={isYearEndPromoActive()} plans={supportPlans(settings.websitePackages)}/>
    {process.env.VERCEL === '1' && <SiteMeasurements/>}
  </LocaleProvider></body></html>
}
