import type { Metadata } from 'next'
import { getLocale } from './locale'
import { localizedPath, translate } from '@/shared/i18n'
export const siteURL = () => new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wasla.my.id').origin
export const serviceAreas = ['Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Bekasi']
export const seoContentUpdatedAt = '2026-11-04'
export const homeSEO = {
  title: 'Jasa Pembuatan Website di Jabodetabek',
  description: 'Wasla Informatika adalah jasa pembuatan website di Jabodetabek: Jakarta, Bogor, Depok, Tangerang, dan Bekasi. Landing page, company profile, dan aplikasi web untuk bisnis.',
  introduction: 'Wasla Informatika menyediakan jasa pembuatan website di Jabodetabek, meliputi Jakarta, Bogor, Depok, Tangerang, dan Bekasi. Kami membuat landing page, website company profile, dan aplikasi web sesuai kebutuhan bisnis Anda.',
}
export const serviceSEO: Record<string, { title: string; description: string }> = {
  'website-development': {
    title: 'Jasa Pembuatan Website di Jabodetabek',
    description: 'Buat website bisnis, landing page, dan company profile bersama Wasla Informatika. Melayani Jakarta, Bogor, Depok, Tangerang, dan Bekasi. Lihat paket dan konsultasikan kebutuhan.',
  },
  'it-consultation': {
    title: 'Jasa IT Consultant di Jabodetabek',
    description: 'Konsultasi IT untuk pemilihan teknologi, perencanaan website, aplikasi, dan integrasi sistem. Diskusikan kebutuhan bisnis di Jakarta, Bogor, Depok, Tangerang, dan Bekasi.',
  },
}
export function pageMeta(title: string, description: string, pathname: string, image?: string | null): Metadata {
  const isHome = pathname === '/' || pathname === '/en'
  const fullTitle = isHome ? `Wasla Informatika | ${title}` : `${title} | Wasla Informatika`
  return { metadataBase: new URL(siteURL()), title: { absolute: fullTitle }, description, alternates: { canonical: pathname },
    openGraph: { title: fullTitle, description, url: pathname, locale: 'id_ID', type: 'website', siteName: 'Wasla Informatika', images: image ? [image] : ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: image ? [image] : ['/opengraph-image'] },
  }
}

export async function localizedPageMeta(title: string, description: string, pathname: string, image?: string | null): Promise<Metadata> {
  const locale = await getLocale()
  const localized = localizedPath(pathname, locale)
  const result = pageMeta(translate(title, locale), translate(description, locale), localized, image)
  return { ...result, alternates: { canonical: localized, languages: { 'id-ID': localizedPath(pathname, 'id'), 'en-US': localizedPath(pathname, 'en'), 'x-default': localizedPath(pathname, 'id') } }, openGraph: { ...result.openGraph, locale: locale === 'en' ? 'en_US' : 'id_ID' } }
}
