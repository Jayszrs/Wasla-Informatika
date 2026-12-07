import type { MetadataRoute } from 'next'
import { getServices, getProjects, getPosts, getTeam } from '@/backend/cms'
import { bekasiWebsiteProjects, bekasiWebsiteSEO, seoContentUpdatedAt, siteURL } from '@/frontend/lib/seo'
import { localizedPath } from '@/shared/i18n'
import { subandri, subandriPath } from '@/shared/network-security'
export const dynamic = 'force-dynamic'
const servicePageDates: Record<string, string> = {
  'website-development': seoContentUpdatedAt,
  'it-consultation': '2026-11-15',
  'custom-software': '2026-11-15',
}
const pageDates: Record<string, string> = {
  '': seoContentUpdatedAt,
  '/cara-membuat-website': seoContentUpdatedAt,
  '/paket-website': bekasiWebsiteSEO.updatedAt,
  [bekasiWebsiteSEO.path]: bekasiWebsiteSEO.updatedAt,
}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts, team] = await Promise.all([getServices(), getProjects(), getPosts(), getTeam()])
  const base = siteURL()
  const profile = team.docs.find(person => person.name.trim().toLowerCase() === subandri.name.toLowerCase())
  const pages = [ ...['', '/tentang-kami', '/layanan', '/paket-website', '/portofolio', '/insights', '/cara-membuat-website', '/kontak', '/privasi', bekasiWebsiteSEO.path].map(p => ({ url: `${base}${p}`, lastModified: pageDates[p] })),
    ...(profile ? [{ url: `${base}${subandriPath}`, lastModified: profile.updatedAt }] : []),
    ...services.docs.map(s => {
      const pageDate = servicePageDates[s.slug]
      return { url: `${base}/layanan/${s.slug}`, lastModified: pageDate && Date.parse(s.updatedAt) < Date.parse(pageDate) ? pageDate : s.updatedAt }
    }),
    ...projects.docs.map(p => ({
      url: `${base}/portofolio/${p.slug}`,
      lastModified: !p.isConcept && bekasiWebsiteProjects.includes(p.slug) && Date.parse(p.updatedAt) < Date.parse(bekasiWebsiteSEO.updatedAt) ? bekasiWebsiteSEO.updatedAt : p.updatedAt,
    })),
    ...posts.docs.map(p => ({ url: `${base}/insights/${p.slug}`, lastModified: p.updatedAt })),
  ]
  return pages.flatMap(page => {
    const path = new URL(page.url).pathname
    const languages = { 'id-ID': `${base}${localizedPath(path, 'id')}`, 'en-US': `${base}${localizedPath(path, 'en')}` }
    return [{ ...page, alternates: { languages } }, { ...page, url: languages['en-US'], alternates: { languages } }]
  })
}
