import type { Metadata } from 'next'
import { getLocale } from './locale'
import { localizedPath, translate } from '@/shared/i18n'
export const siteURL = () => process.env.VERCEL_ENV === 'production' ? 'https://wasla.my.id' : new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wasla.my.id').origin
export const serviceAreas = ['Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Bekasi']
export const seoContentUpdatedAt = '2026-12-06'
export const localServiceContentUpdatedAt = '2026-12-24'
export const bekasiWebsiteSEO = {
  title: 'Jasa Pembuatan Website Bekasi',
  description: 'Jasa pembuatan website untuk Kota dan Kabupaten Bekasi. Pilih landing page atau website company profile dengan CMS sesuai anggaran dan lihat contoh proyek lokal.',
  path: '/jasa-pembuatan-website-bekasi',
  updatedAt: localServiceContentUpdatedAt,
}
export const bekasiWebsiteProjects = ['mahameru-baja-indonesia', 'sit-permata-hati-bekasi', 'cimuning-e-katalog', 'ipnu-kota-bekasi']
export const homeSEO = {
  title: 'Jasa Pembuatan Website untuk Bisnis',
  titleEn: 'Website Development for Businesses',
  description: 'Jasa pembuatan website di Bekasi dan Jabodetabek untuk bisnis dan organisasi. Lihat contoh landing page, company profile, website CMS, serta paket Wasla Informatika.',
  descriptionEn: 'Wasla Informatika builds websites for businesses and organisations in Bekasi and Greater Jakarta. Explore landing pages, company websites, CMS projects, and packages.',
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
  'custom-software': {
    title: 'Jasa Pembuatan Software Custom di Jabodetabek',
    description: 'Jasa pembuatan software custom untuk alur kerja, dashboard, dan integrasi bisnis di Jabodetabek. Bahas kebutuhan, tahapan pengembangan, dan estimasi bersama Wasla.',
  },
}
export function pageMeta(title: string, description: string, pathname: string, image?: string | null): Metadata {
  const isHome = pathname === '/' || pathname === '/en'
  const canonical = new URL(pathname, siteURL()).href
  const fullTitle = isHome ? `Wasla Informatika | ${title}` : `${title} | Wasla Informatika`
  return { metadataBase: new URL(siteURL()), title: { absolute: fullTitle }, description, alternates: { canonical },
    openGraph: { title: fullTitle, description, url: canonical, locale: 'id_ID', type: 'website', siteName: 'Wasla Informatika', images: image ? [image] : ['/opengraph-image'] },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: image ? [image] : ['/opengraph-image'] },
  }
}

export async function localizedPageMeta(title: string, description: string, pathname: string, image?: string | null): Promise<Metadata> {
  const locale = await getLocale()
  const localized = localizedPath(pathname, locale)
  const result = pageMeta(translate(title, locale), translate(description, locale), localized, image)
  const id = new URL(localizedPath(pathname, 'id'), siteURL()).href
  const en = new URL(localizedPath(pathname, 'en'), siteURL()).href
  return { ...result, alternates: { ...result.alternates, languages: { 'id-ID': id, 'en-US': en, 'x-default': id } }, openGraph: { ...result.openGraph, locale: locale === 'en' ? 'en_US' : 'id_ID' } }
}
